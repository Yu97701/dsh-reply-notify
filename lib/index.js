import { spawn } from "node:child_process";
import z from "@deepseek-ai/schemastery";
// src/raise-route.ts
/**
* The one name both halves of this plugin share: the host route a desktop page
* calls to ask for a window raise. It lives apart from the host implementation
* because the browser bundle must not pull in `node:child_process`.
*/
/** Raise route pathname; the shell serves only `/`, `/index.html` and `/assets/*` itself. */
const RAISE_ROUTE = "/__session-notification/raise";
/** Launch detached and silent: the process exists only to lose the instance lock. */
const launchApp = (execPath, env) => {
	spawn(execPath, [], {
		env,
		detached: true,
		stdio: "ignore"
	}).unref();
};
/** Environment for a relaunch: the app binary, but no longer in Node mode. */
function appEnvironment(env) {
	const copy = { ...env };
	delete copy.ELECTRON_RUN_AS_NODE;
	return copy;
}
/**
* Build the raise route handler.
* @param deps - injectable environment, executable, clock and launcher.
* @returns a handler that answers one request and raises at most once per debounce window.
*/
function createRaiseHandler(deps = {}) {
	const { env = process.env, execPath = process.execPath, now = Date.now, launch = launchApp } = deps;
	let lastRaise = Number.NEGATIVE_INFINITY;
	return (req, res) => {
		if (req.method !== "POST") {
			res.writeHead(405).end();
			return;
		}
		if (env.ELECTRON_RUN_AS_NODE === void 0 || env.DSH_DESKTOP_DEV_APP === "1") {
			res.writeHead(503).end();
			return;
		}
		const at = now();
		if (at - lastRaise >= 800) {
			lastRaise = at;
			launch(execPath, appEnvironment(env));
		}
		res.writeHead(200, { "content-type": "application/json" }).end("{\"ok\":true}");
	};
}
/**
* Register the raise route on the host web server, once that service exists.
* @param ctx - Host context.
* @param deps - injectable parts of the handler, for tests.
*/
function registerDesktopRaise(ctx, deps = {}) {
	ctx.inject(["webServer"], (webCtx) => {
		const { webServer } = webCtx;
		if (webServer === void 0) return;
		const dispose = webServer.register({
			kind: "exact",
			path: RAISE_ROUTE,
			handler: createRaiseHandler(deps)
		});
		webCtx.effect(() => dispose, "dsh-session-notification: raise route");
	});
}
// src/turn-facts-route.ts
/** Same-origin route shared by the host handler and the client cost reader. */
const TURN_FACTS_ROUTE = "/dsh-reply-notify/turn-facts";
// src/turn-facts.ts
/**
* Find the newest closed turn in the live session event window.
* @param events - recorded session events in order.
* @returns the matching start/end seq range, if the window contains one.
*/
function latestCompletedTurn(events) {
	if (!Array.isArray(events)) return void 0;
	let endIndex = -1;
	for (let index = events.length - 1; index >= 0; index -= 1) {
		const event = events[index];
		if (event?.type === "turn/end" && Number.isSafeInteger(event.seq)) {
			endIndex = index;
			break;
		}
	}
	if (endIndex < 0) return void 0;
	const end = events[endIndex];
	const turn = typeof end.data?.turn === "number" ? end.data.turn : void 0;
	const reason = end.data?.reason;
	const reasonKind = typeof reason === "object" && reason !== null && typeof reason.kind === "string" ? reason.kind : void 0;
	for (let index = endIndex - 1; index >= 0; index -= 1) {
		const event = events[index];
		if (event?.type !== "turn/start" || !Number.isSafeInteger(event.seq)) continue;
		const startedTurn = typeof event.data?.turn === "number" ? event.data.turn : void 0;
		if (turn !== void 0 && startedTurn !== void 0 && startedTurn !== turn) continue;
		return {
			startSeq: event.seq,
			endSeq: end.seq,
			...turn === void 0 ? {} : { turn },
			...reasonKind === void 0 ? {} : { reasonKind }
		};
	}
}
function toCostFacts(value, state) {
	if (typeof value !== "object" || value === null) return null;
	const result = value;
	if (result.found !== true || typeof result.cost !== "number" || !Number.isFinite(result.cost)) return null;
	const config = state?.config;
	const currency = typeof config?.currency === "string" && config.currency.length > 0 ? config.currency : "USD";
	const decimals = typeof config?.decimals === "number" && Number.isFinite(config.decimals) ? Math.min(10, Math.max(0, Math.round(config.decimals))) : 4;
	let tokens = 0;
	if (Array.isArray(result.rows)) {
		for (const row of result.rows) if (typeof row === "object" && row !== null && typeof row.tokens === "number") tokens += row.tokens;
	}
	return {
		amount: result.cost,
		currency,
		decimals,
		tokens
	};
}
/**
* Read the optional cost-meter service without making it a hard dependency.
* @param ctx - host context.
* @param sessionId - closed turn's session identity.
* @param bounds - start/end seq of that turn.
* @returns formatted-source facts, or null when dsh-cost-meter is absent / has no priced entry.
*/
async function readTurnCost(ctx, sessionId, bounds) {
	try {
		const meter = ctx.get?.("costMeter");
		if (meter?.getTurnCost === void 0) return null;
		const state = meter.getState === void 0 ? void 0 : await meter.getState();
		const currency = state?.config?.currency;
		return toCostFacts(await meter.getTurnCost(sessionId, bounds.startSeq, bounds.endSeq, typeof currency === "string" ? currency : void 0), state);
	} catch {
		return null;
	}
}
/**
* Build the authenticated same-origin route handler.
* @param ctx - host context used to read live sessions and the optional costMeter service.
* @returns HTTP request handler.
*/
function createTurnFactsHandler(ctx) {
	return (req, res) => {
		(async () => {
			res.setHeader("content-type", "application/json; charset=utf-8");
			res.setHeader("cache-control", "no-store");
			if (req.method !== "GET") {
				res.writeHead(405).end(JSON.stringify({
					ok: false,
					error: "method-not-allowed"
				}));
				return;
			}
			const sessionId = new URL(req.url ?? "", "http://dsh.local").searchParams.get("sessionId")?.trim() ?? "";
			if (sessionId.length === 0 || sessionId.length > 512) {
				res.writeHead(400).end(JSON.stringify({
					ok: false,
					error: "invalid-session"
				}));
				return;
			}
			const events = (ctx.get?.("sessions"))?.get?.(sessionId)?.snapshotEvents?.();
			const bounds = latestCompletedTurn(events);
			if (bounds === void 0) {
				res.writeHead(404).end(JSON.stringify({
					ok: false,
					error: "turn-not-found"
				}));
				return;
			}
			const body = {
				ok: true,
				cost: await readTurnCost(ctx, sessionId, bounds),
				...bounds.reasonKind === void 0 ? {} : { end: { kind: bounds.reasonKind } }
			};
			res.writeHead(200).end(JSON.stringify(body));
		})().catch(() => {
			if (!res.headersSent) res.writeHead(500);
			res.end(JSON.stringify({
				ok: false,
				error: "turn-facts-failed"
			}));
		});
	};
}
/**
* Register the turn-facts route once the host web server is ready.
* @param ctx - host context.
*/
function registerTurnFacts(ctx) {
	ctx.inject(["webServer"], (webCtx) => {
		const host = webCtx.webServer;
		if (host === void 0) return;
		const dispose = host.register({
			kind: "exact",
			path: TURN_FACTS_ROUTE,
			handler: createTurnFactsHandler(ctx)
		});
		webCtx.effect(() => dispose, "dsh-reply-notify: turn facts route");
	});
}
// src/webhook-route.ts
/** Same-origin route shared by the host delivery proxy and the client. */
const WEBHOOK_ROUTE = "/dsh-reply-notify/push";
// src/webhook.ts
const MAX_BODY_BYTES = 65536;
const MAX_RESPONSE_STATUS = 599;
function parsePushRequest(value) {
	if (typeof value !== "object" || value === null) return void 0;
	const raw = value;
	if (typeof raw.url !== "string") return void 0;
	let url;
	try {
		url = new URL(raw.url);
	} catch {
		return;
	}
	if (url.protocol !== "https:" && url.protocol !== "http:") return void 0;
	if (raw.payload === void 0 || typeof raw.payload !== "object" || raw.payload === null) return void 0;
	const payload = raw.payload;
	if (typeof payload.title !== "string" || typeof payload.body !== "string" || typeof payload.kind !== "string") return void 0;
	if (payload.title.length > 500 || payload.body.length > 8e3) return void 0;
	return {
		url: url.toString(),
		payload: {
			title: payload.title,
			body: payload.body,
			kind: payload.kind,
			...typeof payload.sessionId === "string" ? { sessionId: payload.sessionId.slice(0, 512) } : {}
		}
	};
}
async function readBody(req) {
	const chunks = [];
	let bytes = 0;
	for await (const chunk of req) {
		const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
		bytes += buffer.length;
		if (bytes > MAX_BODY_BYTES) return void 0;
		chunks.push(buffer);
	}
	return Buffer.concat(chunks).toString("utf8");
}
/**
* Send one webhook; injectable for tests.
* @param url - absolute http(s) endpoint.
* @param payload - alert payload, enqueued as JSON.
* @param fetchImpl - fetch implementation.
* @returns whether the endpoint answered with a 2xx status.
*/
async function sendWebhook(url, payload, fetchImpl = fetch) {
	try {
		const response = await fetchImpl(url, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				source: "dsh-reply-notify",
				...payload,
				at: (/* @__PURE__ */ new Date()).toISOString()
			}),
			signal: AbortSignal.timeout(8e3)
		});
		return {
			ok: response.ok,
			status: response.status
		};
	} catch {
		return { ok: false };
	}
}
/**
* Build the authenticated same-origin host handler.
* @param fetchImpl - fetch implementation, injectable for tests.
* @returns Node HTTP handler.
*/
function createWebhookHandler(fetchImpl = fetch) {
	return (req, res) => {
		(async () => {
			res.setHeader("content-type", "application/json; charset=utf-8");
			res.setHeader("cache-control", "no-store");
			if (req.method !== "POST") {
				res.writeHead(405).end(JSON.stringify({
					ok: false,
					error: "method-not-allowed"
				}));
				return;
			}
			const raw = await readBody(req);
			if (raw === void 0) {
				res.writeHead(413).end(JSON.stringify({
					ok: false,
					error: "payload-too-large"
				}));
				return;
			}
			let parsed;
			try {
				parsed = JSON.parse(raw);
			} catch {
				res.writeHead(400).end(JSON.stringify({
					ok: false,
					error: "invalid-json"
				}));
				return;
			}
			const request = parsePushRequest(parsed);
			if (request === void 0) {
				res.writeHead(400).end(JSON.stringify({
					ok: false,
					error: "invalid-push-request"
				}));
				return;
			}
			const result = await sendWebhook(request.url, request.payload, fetchImpl);
			const status = typeof result.status === "number" && result.status <= MAX_RESPONSE_STATUS ? result.status : void 0;
			res.writeHead(result.ok ? 200 : 502).end(JSON.stringify({
				ok: result.ok,
				...status === void 0 ? {} : { status }
			}));
		})().catch(() => {
			if (!res.headersSent) res.writeHead(500);
			res.end(JSON.stringify({
				ok: false,
				error: "push-failed"
			}));
		});
	};
}
/**
* Register the push route on the host web server.
* @param ctx - host context.
* @param fetchImpl - fetch implementation, injectable for tests.
*/
function registerWebhook(ctx, fetchImpl = fetch) {
	ctx.inject(["webServer"], (webCtx) => {
		const host = webCtx.webServer;
		if (host === void 0) return;
		const dispose = host.register({
			kind: "exact",
			path: WEBHOOK_ROUTE,
			handler: createWebhookHandler(fetchImpl)
		});
		webCtx.effect(() => dispose, "dsh-reply-notify: webhook route");
	});
}
// src/settings.ts
/**
* Durable notification preferences shared by the Host schema and the browser
* scope. This module is deliberately free of schemastery so the browser half
* and the test suite can import it without a Host dependency; the schemastery
* wire schema lives in `schema.ts` (Host half only).
*/
/** Settings namespace owned by the notification plugin. */
const NOTIFICATIONS_NS = "dsh-session-notification";
/** The four notification kinds the plugin can raise. */
const NOTIFICATION_TYPES = [
	"completed",
	"failed",
	"question",
	"permission"
];
/** How one alert is presented to the user. */
const ALERT_STYLES = [
	"system",
	"toast",
	"modal",
	"banner"
];
/**
* When the currently active (viewed) session alerts:
* - `hidden`: only when the tab is backgrounded or the window minimized (default);
* - `unfocused`: also alerts when focus switches to another application (even if still on screen);
* - `always`: always alerts, even while actively viewing the foreground session.
*/
const CURRENT_NOTIFICATION_MODES = [
	"hidden",
	"unfocused",
	"always"
];
/**
* Which sessions alert, and whether a main session waits for its subagents:
* - `all`: every session alerts, including subagents;
* - `main`: only the main session alerts, as soon as it goes idle;
* - `main-wait`: only the main session alerts, held until every subagent it
*   spawned has finished (the fan-out, not a pause between waves).
*/
const NOTIFICATION_MODES = [
	"all",
	"main",
	"main-wait"
];
/**
* The four built-in sound effects. Each notification kind defaults to one of
* them and can be reassigned to any other (or to `none`).
*/
const SOUND_IDS = [
	"chime",
	"fault",
	"pop",
	"alert",
	"success",
	"ding",
	"soft",
	"double",
	"wood",
	"request",
	"urgent",
	"bell",
	"drop",
	"sweep"
];
/** Default preferences applied when the user document holds no override. */
const DEFAULT_NOTIFICATION_SETTINGS = Object.freeze({
	alertStyle: "system",
	browserEnabled: true,
	currentNotificationMode: "always",
	notificationMode: "main-wait",
	showTurnCost: true,
	webhookEnabled: false,
	webhookUrl: "",
	repeatReminderMinutes: 10,
	quietHoursEnabled: false,
	inlineApproval: false,
	mutedSessions: [],
	quietHoursStart: "22:00",
	quietHoursEnd: "08:00",
	soundEnabled: true,
	volume: .7,
	types: Object.freeze({
		completed: Object.freeze({
			enabled: true,
			sound: "success"
		}),
		failed: Object.freeze({
			enabled: true,
			sound: "success"
		}),
		question: Object.freeze({
			enabled: true,
			sound: "success"
		}),
		permission: Object.freeze({
			enabled: true,
			sound: "success"
		})
	})
});
/** Default sound per notification kind for the frozen 2026-12-23 baseline. */
const DEFAULT_SOUND = Object.freeze({
	completed: "success",
	failed: "success",
	question: "success",
	permission: "success"
});
/**
* Narrow one candidate to a sound id.
* @param value - value crossing the settings or wire boundary.
* @returns whether the value is a selectable sound id.
*/
function isSoundId(value) {
	return value === "none" || value === "custom" || SOUND_IDS.some((sound) => sound === value);
}
/**
* Narrow one candidate to an alert style.
* @param value - value crossing the settings or wire boundary.
* @returns whether the value is a selectable presentation style.
*/
function isAlertStyle(value) {
	return ALERT_STYLES.some((style) => style === value);
}
/**
* Narrow one candidate to a current-session notification mode.
* @param value - value crossing the settings or wire boundary.
* @returns whether the value is a selectable current-session notification mode.
*/
function isCurrentNotificationMode(value) {
	return CURRENT_NOTIFICATION_MODES.some((mode) => mode === value);
}
/**
* Narrow one candidate to a notification mode.
* @param value - value crossing the settings or wire boundary.
* @returns whether the value is a selectable notification mode.
*/
function isNotificationMode(value) {
	return NOTIFICATION_MODES.some((mode) => mode === value);
}
/**
* Merge an unknown wire section over the defaults, dropping malformed fields
* so a hand-edited user document degrades to the default rather than to a
* broken player configuration.
* @param raw - the raw user-layer section (or undefined when absent).
* @returns a complete, valid settings object.
*/
function resolveNotificationSettings(raw) {
	const source = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? raw : {};
	const typeConfig = (kind) => {
		const entry = source.types;
		const own = typeof entry === "object" && entry !== null && !Array.isArray(entry) ? entry[kind] : void 0;
		const config = typeof own === "object" && own !== null && !Array.isArray(own) ? own : {};
		return {
			enabled: typeof config.enabled === "boolean" ? config.enabled : true,
			sound: isSoundId(config.sound) ? config.sound : DEFAULT_SOUND[kind]
		};
	};
	const volume = typeof source.volume === "number" && Number.isFinite(source.volume) ? Math.min(1, Math.max(0, source.volume)) : DEFAULT_NOTIFICATION_SETTINGS.volume;
	const repeatRaw = typeof source.repeatReminderMinutes === "number" && Number.isFinite(source.repeatReminderMinutes) ? source.repeatReminderMinutes : DEFAULT_NOTIFICATION_SETTINGS.repeatReminderMinutes;
	const repeatReminderMinutes = Math.min(1440, Math.max(0, Math.round(repeatRaw)));
	const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
	const quietStart = typeof source.quietHoursStart === "string" && timePattern.test(source.quietHoursStart) ? source.quietHoursStart : DEFAULT_NOTIFICATION_SETTINGS.quietHoursStart;
	const quietEnd = typeof source.quietHoursEnd === "string" && timePattern.test(source.quietHoursEnd) ? source.quietHoursEnd : DEFAULT_NOTIFICATION_SETTINGS.quietHoursEnd;
	const currentMode = () => isCurrentNotificationMode(source.currentNotificationMode) ? source.currentNotificationMode : source.notifyCurrent === true ? "always" : source.notifyCurrent === false ? "hidden" : DEFAULT_NOTIFICATION_SETTINGS.currentNotificationMode;
	const mode = () => {
		if (isNotificationMode(source.notificationMode)) return source.notificationMode;
		if (source.mainOnly === false) return "all";
		if (source.waitForSubagents === false) return "main";
		return DEFAULT_NOTIFICATION_SETTINGS.notificationMode;
	};
	return {
		alertStyle: isAlertStyle(source.alertStyle) ? source.alertStyle : DEFAULT_NOTIFICATION_SETTINGS.alertStyle,
		browserEnabled: typeof source.browserEnabled === "boolean" ? source.browserEnabled : DEFAULT_NOTIFICATION_SETTINGS.browserEnabled,
		currentNotificationMode: currentMode(),
		notificationMode: mode(),
		showTurnCost: typeof source.showTurnCost === "boolean" ? source.showTurnCost : DEFAULT_NOTIFICATION_SETTINGS.showTurnCost,
		webhookEnabled: typeof source.webhookEnabled === "boolean" ? source.webhookEnabled : DEFAULT_NOTIFICATION_SETTINGS.webhookEnabled,
		webhookUrl: typeof source.webhookUrl === "string" ? source.webhookUrl.slice(0, 2048) : DEFAULT_NOTIFICATION_SETTINGS.webhookUrl,
		repeatReminderMinutes,
		quietHoursEnabled: typeof source.quietHoursEnabled === "boolean" ? source.quietHoursEnabled : DEFAULT_NOTIFICATION_SETTINGS.quietHoursEnabled,
		inlineApproval: typeof source.inlineApproval === "boolean" ? source.inlineApproval : DEFAULT_NOTIFICATION_SETTINGS.inlineApproval,
		mutedSessions: Array.isArray(source.mutedSessions) ? [...new Set(source.mutedSessions.filter((id) => typeof id === "string" && id.length > 0).slice(0, 500))] : DEFAULT_NOTIFICATION_SETTINGS.mutedSessions,
		quietHoursStart: quietStart,
		quietHoursEnd: quietEnd,
		soundEnabled: typeof source.soundEnabled === "boolean" ? source.soundEnabled : DEFAULT_NOTIFICATION_SETTINGS.soundEnabled,
		volume,
		types: {
			completed: typeConfig("completed"),
			failed: typeConfig("failed"),
			question: typeConfig("question"),
			permission: typeConfig("permission")
		}
	};
}
// src/schema.ts
/**
* Schemastery wire schema for the `dsh-session-notification` settings namespace.
* Host-half only: the browser scope validates against the serialized wire
* schema served by the Host, never this module. The schema types the
* PERSISTED shape: it records the choice of `custom` but not the audio
* itself, which lives browser-locally and is resolved at dispatch time.
*/
const SOUND_UNION = z.union([
	...SOUND_IDS,
	"custom",
	"none"
]);
const typeSchema = z.object({
	enabled: z.boolean().default(true),
	sound: SOUND_UNION.default("none")
});
/** Durable notification-preferences schema shared by the settings seam. */
const NotificationSettingsSchema = z.object({
	alertStyle: z.union([...ALERT_STYLES]).default(DEFAULT_NOTIFICATION_SETTINGS.alertStyle),
	browserEnabled: z.boolean().default(DEFAULT_NOTIFICATION_SETTINGS.browserEnabled),
	currentNotificationMode: z.union([...CURRENT_NOTIFICATION_MODES]).default(DEFAULT_NOTIFICATION_SETTINGS.currentNotificationMode),
	notificationMode: z.union([...NOTIFICATION_MODES]).default(DEFAULT_NOTIFICATION_SETTINGS.notificationMode),
	showTurnCost: z.boolean().default(DEFAULT_NOTIFICATION_SETTINGS.showTurnCost),
	webhookEnabled: z.boolean().default(DEFAULT_NOTIFICATION_SETTINGS.webhookEnabled),
	webhookUrl: z.string().max(2048).default(DEFAULT_NOTIFICATION_SETTINGS.webhookUrl),
	repeatReminderMinutes: z.number().min(0).max(1440).default(DEFAULT_NOTIFICATION_SETTINGS.repeatReminderMinutes),
	quietHoursEnabled: z.boolean().default(DEFAULT_NOTIFICATION_SETTINGS.quietHoursEnabled),
	inlineApproval: z.boolean().default(DEFAULT_NOTIFICATION_SETTINGS.inlineApproval),
	mutedSessions: z.array(z.string()).default([]),
	quietHoursStart: z.string().default(DEFAULT_NOTIFICATION_SETTINGS.quietHoursStart),
	quietHoursEnd: z.string().default(DEFAULT_NOTIFICATION_SETTINGS.quietHoursEnd),
	soundEnabled: z.boolean().default(DEFAULT_NOTIFICATION_SETTINGS.soundEnabled),
	volume: z.number().min(0).max(1).default(DEFAULT_NOTIFICATION_SETTINGS.volume),
	types: z.object({
		[NOTIFICATION_TYPES[0]]: typeSchema,
		[NOTIFICATION_TYPES[1]]: typeSchema,
		[NOTIFICATION_TYPES[2]]: typeSchema,
		[NOTIFICATION_TYPES[3]]: typeSchema
	}).default({
		completed: {
			enabled: true,
			sound: "success"
		},
		failed: {
			enabled: true,
			sound: "success"
		},
		question: {
			enabled: true,
			sound: "success"
		},
		permission: {
			enabled: true,
			sound: "success"
		}
	})
});
// src/index.ts
/**
* Start the host half: desktop window raise and read-only turn cost facts.
* @param ctx - Host context.
*/
function apply(ctx) {
	registerDesktopRaise(ctx);
	registerTurnFacts(ctx);
	registerWebhook(ctx);
}
export { CURRENT_NOTIFICATION_MODES, DEFAULT_NOTIFICATION_SETTINGS, NOTIFICATIONS_NS, NOTIFICATION_TYPES, NotificationSettingsSchema, SOUND_IDS, TURN_FACTS_ROUTE, WEBHOOK_ROUTE, apply, latestCompletedTurn, readTurnCost, resolveNotificationSettings, sendWebhook };
