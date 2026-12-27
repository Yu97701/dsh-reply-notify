window.__ModuleLoader__.load({
	id: "@local/dsh-reply-notify",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let _deepseek_ai_dsh_client_store = require("@deepseek-ai/dsh-client-store");
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/settings.ts
		/**
		* Durable notification preferences shared by the Host schema and the browser
		* scope. This module is deliberately free of schemastery so the browser half
		* and the test suite can import it without a Host dependency; the schemastery
		* wire schema lives in `schema.ts` (Host half only).
		*/
		/** Settings namespace owned by the notification plugin. */
		const NOTIFICATIONS_NS = "dsh-session-notification";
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
		/**
		* Convert the original reply-notify v1 settings into the unified v2 model.
		* Old preferences are preserved: the selected style, completion sound,
		* approval switches/sound and volume. The previous plugin alerted even while
		* the matching session was focused, so migrated users start with `always`;
		* subagents were already excluded, which maps to `main`.
		* @param raw - parsed v1 settings, or anything else.
		* @returns a v2 candidate to pass through {@link resolveNotificationSettings}.
		*/
		function legacyReplyNotifySettings(raw) {
			if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return void 0;
			const old = raw;
			const legacyStyle = isAlertStyle(old.style) ? old.style : "system";
			const legacySound = typeof old.sound === "string" && isSoundId(old.sound) ? old.sound : "success";
			const legacyApprovalSound = typeof old.approvalSound === "string" && isSoundId(old.approvalSound) ? old.approvalSound : "request";
			const volume = typeof old.volume === "number" && Number.isFinite(old.volume) ? Math.min(1, Math.max(0, old.volume / 100)) : DEFAULT_NOTIFICATION_SETTINGS.volume;
			const approvalSoundEnabled = old.approvalSoundEnabled !== false;
			return {
				alertStyle: legacyStyle,
				browserEnabled: true,
				currentNotificationMode: "always",
				notificationMode: "main",
				soundEnabled: legacySound !== "none" || approvalSoundEnabled && legacyApprovalSound !== "none",
				volume,
				types: {
					completed: {
						enabled: true,
						sound: legacySound
					},
					failed: {
						enabled: true,
						sound: legacySound
					},
					question: {
						enabled: false,
						sound: "pop"
					},
					permission: {
						enabled: old.approvalNotify !== false,
						sound: approvalSoundEnabled ? legacyApprovalSound : "none"
					}
				}
			};
		}
		// src/client/local-settings.ts
		/** localStorage key holding the whole preferences section. */
		const LOCAL_STORAGE_KEY = `${NOTIFICATIONS_NS}:preferences`;
		/** Read the browser storage when present (absent in Node/SSR). */
		function storage() {
			try {
				return typeof localStorage === "undefined" ? void 0 : localStorage;
			} catch {
				return;
			}
		}
		/** Parse one stored section; anything malformed resolves to the defaults. */
		function parseStored(raw) {
			if (raw === null) return void 0;
			try {
				return JSON.parse(raw);
			} catch {
				return;
			}
		}
		/**
		* Create the browser-local scope.
		* @returns a scope whose snapshot is `ready` immediately, backed by
		* localStorage when available and by memory otherwise.
		*/
		function createLocalSettingsScope() {
			const listeners = /* @__PURE__ */ new Set();
			const notify = () => {
				for (const listener of listeners) listener();
			};
			const stored = storage()?.getItem(LOCAL_STORAGE_KEY) ?? null;
			let initialRaw = parseStored(stored);
			if (stored === null) initialRaw = legacyReplyNotifySettings(parseStored(storage()?.getItem("dsh.reply-notify.settings") ?? null)) ?? void 0;
			let value = resolveNotificationSettings(initialRaw);
			let revision = 1;
			const snapshot = () => ({
				status: "ready",
				value,
				base: DEFAULT_NOTIFICATION_SETTINGS,
				user: void 0,
				revision,
				writable: true
			});
			const commit = (next, persist) => {
				value = next;
				revision += 1;
				if (persist) try {
					storage()?.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
				} catch {}
				notify();
			};
			if (typeof window !== "undefined") window.addEventListener("storage", (event) => {
				if (event.key !== LOCAL_STORAGE_KEY) return;
				commit(resolveNotificationSettings(parseStored(event.newValue)), false);
			});
			return {
				getSnapshot: snapshot,
				subscribe(listener) {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				},
				async mutate(ops, _expectedRevision) {
					const next = JSON.parse(JSON.stringify(value));
					for (const op of ops) {
						if (op.path.length === 0) {
							if (op.op === "set") {
								for (const key of Object.keys(next)) delete next[key];
								Object.assign(next, op.value);
							}
							continue;
						}
						if (op.op === "set") deepSet(next, op.path, op.value);
						else deepUnset(next, op.path);
					}
					commit(resolveNotificationSettings(next), true);
					return true;
				},
				async set(field, fieldValue) {
					commit(resolveNotificationSettings({
						...value,
						[field]: fieldValue
					}), true);
					return true;
				},
				async unset(field) {
					const fallback = DEFAULT_NOTIFICATION_SETTINGS[field];
					commit(resolveNotificationSettings({
						...value,
						[field]: fallback
					}), true);
					return true;
				}
			};
		}
		/** Walk one path and assign the value at its end (creating intermediates). */
		function deepSet(root, path, value) {
			let cursor = root;
			for (let index = 0; index < path.length - 1; index += 1) {
				const segment = path[index];
				const next = cursor[segment];
				if (typeof next !== "object" || next === null || Array.isArray(next)) {
					const created = {};
					cursor[segment] = created;
					cursor = created;
				} else cursor = next;
			}
			cursor[path[path.length - 1]] = value;
		}
		/** Walk one path and delete the value at its end (no-op when absent). */
		function deepUnset(root, path) {
			let cursor = root;
			for (let index = 0; index < path.length - 1; index += 1) {
				const next = cursor[path[index]];
				if (typeof next !== "object" || next === null || Array.isArray(next)) return;
				cursor = next;
			}
			delete cursor[path[path.length - 1]];
		}
		// src/client/tab-coordinator.ts
		/**
		* Cross-tab notification arbitration (B + C).
		*
		* Every open dsh tab runs its own plugin instance and receives the same
		* session events, so one completion would ring once per open tab. This
		* coordinator claims each event (`sessionId:kind`) over a BroadcastChannel:
		* a claim is broadcast, a short arbitration window collects rivals, and one
		* tab wins — the earliest claim, tab id breaking a tie. The winner dispatches,
		* every other tab stays silent for that event.
		*
		* Visibility first (C): a visible tab claims immediately, a background tab
		* waits a short grace period so the tab you are actually looking at takes the
		* event first; only when no visible tab claims does a background tab proceed.
		*
		* Without BroadcastChannel the claim always succeeds — the pre-coordination
		* behavior (one alert per tab) rather than silence.
		*/
		/** Channel name shared by every same-origin dsh tab. */
		const CHANNEL_NAME = "dsh-session-notification";
		/** Window in ms during which a rival's claim can beat ours. */
		const DEFAULT_ARBITRATION_MS = 50;
		/** How long a background tab yields the floor to a visible one. */
		const DEFAULT_VISIBLE_GRACE_MS = 60;
		/** Window in ms in which a repeated claim for the same event is a duplicate. */
		const DEFAULT_DEDUPE_WINDOW_MS = 1e3;
		/** The shared channel, when the browser exposes BroadcastChannel. */
		function defaultChannel() {
			try {
				if (typeof BroadcastChannel === "undefined") return void 0;
				return new BroadcastChannel(CHANNEL_NAME);
			} catch {
				return;
			}
		}
		/** Whether this tab is the one the user is looking at. */
		function defaultVisible() {
			return typeof document === "undefined" || document.visibilityState === "visible";
		}
		const delay = (ms) => new Promise((resolve) => {
			setTimeout(resolve, ms);
		});
		/**
		* Create the cross-tab coordinator.
		* @param options - channel/clock/window overrides (tests).
		* @returns the coordinator.
		*/
		function createTabCoordinator(options = {}) {
			const arbitrationMs = options.arbitrationMs ?? DEFAULT_ARBITRATION_MS;
			const visibleGraceMs = options.visibleGraceMs ?? DEFAULT_VISIBLE_GRACE_MS;
			const dedupeWindowMs = options.dedupeWindowMs ?? DEFAULT_DEDUPE_WINDOW_MS;
			const now = options.now ?? (() => Date.now());
			const visible = options.visible ?? defaultVisible;
			const tabId = options.tabId ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
			const channel = options.channel === void 0 ? defaultChannel() : options.channel ?? void 0;
			const recent = /* @__PURE__ */ new Map();
			const rivals = /* @__PURE__ */ new Map();
			const wins = /* @__PURE__ */ new Set();
			/** Earlier claim wins; equal timestamps fall back to the tab id. */
			const beats = (a, b) => a.at < b.at || a.at === b.at && a.tabId < b.tabId;
			const onMessage = (event) => {
				const message = event.data;
				if (message === null || typeof message !== "object") return;
				const { key, tabId: sender, type, at } = message;
				if (sender === void 0 || sender === tabId || typeof key !== "string") return;
				if (type === "claim" && typeof at === "number") {
					const current = rivals.get(key);
					if (current === void 0 || beats({
						at,
						tabId: sender
					}, current)) rivals.set(key, {
						at,
						tabId: sender
					});
				} else if (type === "win") {
					wins.add(key);
					setTimeout(() => {
						wins.delete(key);
					}, dedupeWindowMs);
				}
			};
			channel?.addEventListener("message", onMessage);
			return {
				async claim(key) {
					const started = now();
					const last = recent.get(key);
					if (last !== void 0 && started - last < dedupeWindowMs) return false;
					recent.set(key, started);
					if (channel === void 0) return true;
					if (!visible()) {
						await delay(visibleGraceMs);
						if (rivals.has(key)) {
							rivals.delete(key);
							return false;
						}
					}
					const mine = {
						at: now(),
						tabId
					};
					channel.postMessage({
						type: "claim",
						key,
						...mine
					});
					await delay(arbitrationMs);
					if (wins.delete(key)) {
						rivals.delete(key);
						return false;
					}
					const rival = rivals.get(key);
					rivals.delete(key);
					if (rival !== void 0 && beats(rival, mine)) return false;
					channel.postMessage({
						type: "win",
						key,
						tabId
					});
					return true;
				},
				dispose() {
					channel?.removeEventListener("message", onMessage);
					channel?.close();
				}
			};
		}
		// src/client/sounds.ts
		/** The four selectable sound effects (the "default four sounds"). */
		const SOUND_PATTERNS = {
			/** 叮咚 — a pleasant ascending two-note chime (E5 → A5). */
			chime: { notes: [{
				at: 0,
				frequency: 659.25,
				duration: .2,
				type: "sine",
				gain: .9
			}, {
				at: .16,
				frequency: 880,
				duration: .4,
				type: "sine",
				gain: .9
			}] },
			/** 低鸣 — a low descending sawtooth pair (A3 → E3). */
			fault: { notes: [{
				at: 0,
				frequency: 220,
				duration: .24,
				type: "sawtooth",
				gain: .45
			}, {
				at: .2,
				frequency: 164.81,
				duration: .42,
				type: "sawtooth",
				gain: .45
			}] },
			/** 轻响 — one short soft triangle pop (A5). */
			pop: { notes: [{
				at: 0,
				frequency: 880,
				duration: .09,
				type: "triangle",
				gain: .8
			}] },
			/** 警示 — a square-wave double beep plus a higher third hit. */
			alert: { notes: [
				{
					at: 0,
					frequency: 660,
					duration: .12,
					type: "square",
					gain: .35
				},
				{
					at: .18,
					frequency: 660,
					duration: .12,
					type: "square",
					gain: .35
				},
				{
					at: .36,
					frequency: 880,
					duration: .24,
					type: "square",
					gain: .35
				}
			] },
			/** 完成上扬 — a rising C-major arpeggio. */
			success: { notes: [
				{
					at: 0,
					frequency: 523.25,
					duration: .45,
					type: "sine",
					gain: .55
				},
				{
					at: .11,
					frequency: 659.25,
					duration: .45,
					type: "sine",
					gain: .55
				},
				{
					at: .22,
					frequency: 783.99,
					duration: .45,
					type: "sine",
					gain: .55
				},
				{
					at: .33,
					frequency: 1046.5,
					duration: .7,
					type: "sine",
					gain: .6
				}
			] },
			/** 清脆叮咚 — bright two-note bell with a soft overtone. */
			ding: { notes: [
				{
					at: 0,
					frequency: 987.77,
					duration: .5,
					type: "sine",
					gain: .7
				},
				{
					at: .13,
					frequency: 1318.51,
					duration: .62,
					type: "sine",
					gain: .55
				},
				{
					at: 0,
					frequency: 987.77,
					duration: .5,
					type: "triangle",
					gain: .2
				}
			] },
			/** 柔和和弦 — a slow four-note chord. */
			soft: { notes: [
				{
					at: 0,
					frequency: 261.63,
					duration: 1.5,
					type: "sine",
					gain: .26
				},
				{
					at: .015,
					frequency: 392,
					duration: 1.5,
					type: "sine",
					gain: .36
				},
				{
					at: .03,
					frequency: 523.25,
					duration: 1.5,
					type: "sine",
					gain: .36
				},
				{
					at: .045,
					frequency: 659.25,
					duration: 1.5,
					type: "sine",
					gain: .36
				}
			] },
			/** 双声提示 — two short square beeps. */
			double: { notes: [{
				at: 0,
				frequency: 880,
				duration: .1,
				type: "square",
				gain: .22
			}, {
				at: .17,
				frequency: 880,
				duration: .1,
				type: "square",
				gain: .22
			}] },
			/** 木质敲击 — a short woody knock. */
			wood: { notes: [
				{
					at: 0,
					frequency: 1400,
					duration: .035,
					type: "triangle",
					gain: .3
				},
				{
					at: 0,
					frequency: 220,
					duration: .09,
					type: "sine",
					gain: .6
				},
				{
					at: .012,
					frequency: 330,
					duration: .07,
					type: "triangle",
					gain: .35
				}
			] },
			/** 请求确认 — a question-like rising and falling phrase. */
			request: { notes: [
				{
					at: 0,
					frequency: 880,
					duration: .2,
					type: "sine",
					gain: .65
				},
				{
					at: .14,
					frequency: 1174.66,
					duration: .2,
					type: "sine",
					gain: .65
				},
				{
					at: .28,
					frequency: 880,
					duration: .45,
					type: "sine",
					gain: .65
				},
				{
					at: .28,
					frequency: 440,
					duration: .45,
					type: "triangle",
					gain: .2
				}
			] },
			/** 紧急三连 — three sharp pulses and a lower tail. */
			urgent: { notes: [
				{
					at: 0,
					frequency: 1046.5,
					duration: .08,
					type: "square",
					gain: .25
				},
				{
					at: .14,
					frequency: 1046.5,
					duration: .08,
					type: "square",
					gain: .25
				},
				{
					at: .28,
					frequency: 1046.5,
					duration: .08,
					type: "square",
					gain: .25
				},
				{
					at: .45,
					frequency: 784,
					duration: .32,
					type: "sine",
					gain: .55
				}
			] },
			/** 清亮铃声 — a shimmering bell with upper partials. */
			bell: { notes: [
				{
					at: 0,
					frequency: 1318.51,
					duration: .9,
					type: "sine",
					gain: .6
				},
				{
					at: 0,
					frequency: 2637.02,
					duration: .5,
					type: "sine",
					gain: .2
				},
				{
					at: 0,
					frequency: 1975.53,
					duration: .28,
					type: "sine",
					gain: .24
				},
				{
					at: .32,
					frequency: 1567.98,
					duration: .9,
					type: "sine",
					gain: .55
				},
				{
					at: .32,
					frequency: 3135.96,
					duration: .4,
					type: "sine",
					gain: .16
				}
			] },
			/** 水滴提示 — a rising drop followed by a small chime. */
			drop: { notes: [{
				at: 0,
				frequency: 420,
				duration: .16,
				type: "sine",
				gain: .65,
				endFrequency: 880
			}, {
				at: .14,
				frequency: 1200,
				duration: .35,
				type: "sine",
				gain: .42
			}] },
			/** 能量上扬 — a triangle sweep into a bright chord. */
			sweep: { notes: [
				{
					at: 0,
					frequency: 300,
					duration: .45,
					type: "triangle",
					gain: .5,
					endFrequency: 1300
				},
				{
					at: .35,
					frequency: 1567.98,
					duration: .4,
					type: "sine",
					gain: .5
				},
				{
					at: .35,
					frequency: 783.99,
					duration: .45,
					type: "sine",
					gain: .25
				}
			] }
		};
		/** Total duration of a pattern in seconds (for scheduling tests). */
		function patternDuration(pattern) {
			let end = 0;
			for (const note of pattern.notes) end = Math.max(end, note.at + note.duration);
			return end;
		}
		/**
		* Fixed preamp applied to the raw synthesis. reply-notify v1 played with a
		* 0.9 × slider/100 curve; its sound recipes were written against that level.
		* The unified v2 engine previously applied a +6 dB boost (2), which made a
		* migrated v1 sound around ten times stronger for the same slider value.
		* Keep the shared engine's stronger limiter/volume design, but calibrate the
		* input to v1's output level so continuity of loudness is preserved.
		*/
		const LOUDNESS_BOOST = .2;
		/** Lead time between `currentTime` and the first scheduled note. */
		const START_LEAD_SECONDS = .02;
		/** Released-oscillator tail kept alive after a note's nominal duration. */
		const NOTE_TAIL_SECONDS = .05;
		/** Quiet margin before the idle suspend, covering gain release and device latency. */
		const IDLE_SUSPEND_MARGIN_SECONDS = .55;
		/** Margin after a custom element or final oscillator ends before suspending. */
		const CUSTOM_IDLE_MARGIN_SECONDS = .25;
		/**
		* Web Audio player. The AudioContext is created lazily on the first play and
		* reused; a suspended context is resumed on every play (including the autoplay
		* policy's initial suspension), so sound starts working as soon as the user
		* has interacted with the page.
		*
		* The context is suspended again once the playback is over — a running
		* AudioContext holds a system output stream (and, on macOS, a
		* `PreventUserIdleSystemSleep` assertion) for as long as it lives, which would
		* pin the machine awake for the whole tab lifetime after a single chime
		* (issue #6). Built-in patterns use their known duration; custom audio uses
		* the element's `ended` event.
		*
		* Signal chain: per-note gain → loudness boost → soft limiter → master
		* (volume) → destination. Normalizing before the volume node is what keeps the
		* slider effective: with the limiter upstream it pins the output near full
		* scale for every setting above its threshold, so mid-range moves changed
		* nothing audible. The limiter (threshold −1 dB, ratio 20) still tames the
		* overs of the boosted synthesis instead of hard-clipping them.
		*/
		var SoundPlayer = class {
			volume;
			context;
			/** The node every source connects to: the fixed loudness boost. */
			input;
			/** The node the volume slider drives, last stage before the destination. */
			volumeNode;
			/** Pending idle-suspend timer; every new playback clears it. */
			idleTimer;
			/** Current custom-audio element and its per-play source node. */
			customAudio;
			customSource;
			/**
			* @param volume - reads the current master volume in [0, 1] at play time.
			*/
			constructor(volume) {
				this.volume = volume;
			}
			/**
			* Play one built-in sound effect.
			* @param sound - the sound id; `none` and `custom` (which plays through
			* {@link playCustom}) play nothing here.
			*/
			play(sound) {
				if (sound === "none" || sound === "custom") return;
				const context = this.ensureContext();
				if (context === void 0 || this.input === void 0 || this.volumeNode === void 0) return;
				const pattern = SOUND_PATTERNS[sound];
				const start = context.currentTime + START_LEAD_SECONDS;
				this.volumeNode.gain.setValueAtTime(clampVolume(this.volume()), start);
				let finalOscillator;
				let finalStop = Number.NEGATIVE_INFINITY;
				for (const note of pattern.notes) {
					const oscillator = context.createOscillator();
					const gain = context.createGain();
					oscillator.type = note.type;
					oscillator.frequency.value = note.frequency;
					const at = start + note.at;
					if (note.endFrequency !== void 0) oscillator.frequency.exponentialRampToValueAtTime(note.endFrequency, at + note.duration);
					gain.gain.setValueAtTime(0, at);
					gain.gain.linearRampToValueAtTime(note.gain, at + .01);
					gain.gain.exponentialRampToValueAtTime(.001, at + note.duration);
					oscillator.connect(gain).connect(this.input);
					const stop = at + note.duration + NOTE_TAIL_SECONDS;
					oscillator.start(at);
					oscillator.stop(stop);
					if (stop > finalStop) {
						finalStop = stop;
						finalOscillator = oscillator;
					}
				}
				finalOscillator?.addEventListener("ended", () => {
					this.scheduleIdleSuspend(CUSTOM_IDLE_MARGIN_SECONDS);
				}, { once: true });
				this.scheduleIdleSuspend(START_LEAD_SECONDS + patternDuration(pattern) + NOTE_TAIL_SECONDS + IDLE_SUSPEND_MARGIN_SECONDS);
			}
			/** Create (or resume) the shared context; undefined outside browsers. */
			ensureContext() {
				if (typeof AudioContext === "undefined") return void 0;
				if (this.context === void 0) {
					this.context = new AudioContext();
					const boost = this.context.createGain();
					boost.gain.value = LOUDNESS_BOOST;
					const limiter = this.context.createDynamicsCompressor();
					limiter.threshold.value = -1;
					limiter.knee.value = 3;
					limiter.ratio.value = 20;
					limiter.attack.value = .001;
					limiter.release.value = .05;
					const volumeNode = this.context.createGain();
					volumeNode.gain.value = clampVolume(this.volume());
					this.input = boost;
					this.volumeNode = volumeNode;
					boost.connect(limiter).connect(volumeNode).connect(this.context.destination);
				}
				if (this.context.state === "suspended") this.context.resume();
				return this.context;
			}
			/**
			* Play a user-supplied audio file (data URL). The element's audio feeds the
			* same boost/limiter/volume chain through a MediaElementSource, so custom
			* audio gets the same loudness treatment as the built-ins instead of being
			* capped at the element's own volume (browser maximum 1.0). When the source
			* cannot be created (unusual browsers), the element plays at the master
			* volume as a fallback.
			*
			* The element's length is unknown, so the idle suspend hangs off `ended`:
			* when playback stops (or is refused) the per-play source is disconnected so
			* nodes do not accumulate, and the shared context is suspended again.
			* @param dataUrl - the audio data URL.
			*/
			playCustom(dataUrl) {
				if (typeof Audio === "undefined") return;
				const context = this.ensureContext();
				if (context === void 0 || this.input === void 0 || this.volumeNode === void 0) {
					const audio = new Audio(dataUrl);
					audio.volume = clampVolume(this.volume());
					audio.play().catch(() => {});
					return;
				}
				this.releaseCustomSource();
				this.volumeNode.gain.setValueAtTime(clampVolume(this.volume()), context.currentTime);
				const audio = new Audio(dataUrl);
				this.customAudio = audio;
				try {
					const source = context.createMediaElementSource(audio);
					source.connect(this.input);
					this.customSource = source;
				} catch (_sourceFailed) {
					audio.volume = clampVolume(this.volume());
				}
				/** Finish this play: drop its source, then let the context go idle. */
				const release = () => {
					if (this.customAudio !== audio) return;
					this.releaseCustomSource();
					this.scheduleIdleSuspend(CUSTOM_IDLE_MARGIN_SECONDS);
				};
				audio.addEventListener("ended", release, { once: true });
				audio.addEventListener("error", release, { once: true });
				audio.play().catch(() => {
					release();
				});
			}
			/**
			* Release every audio resource this player owns: the pending idle timer, the
			* live custom source, and the shared context. Called when the plugin unloads
			* so an unloaded page never keeps a system output stream (or its power
			* assertion) alive.
			*/
			dispose() {
				this.clearIdleSuspend();
				this.releaseCustomSource();
				const context = this.context;
				this.context = void 0;
				this.input = void 0;
				this.volumeNode = void 0;
				if (context !== void 0 && context.state !== "closed") context.close();
			}
			/** Disconnect and forget the live custom-audio source, if any. */
			releaseCustomSource() {
				this.customSource?.disconnect();
				this.customSource = void 0;
				this.customAudio = void 0;
			}
			/** Schedule the idle suspend, replacing any pending one. */
			scheduleIdleSuspend(delaySeconds) {
				this.clearIdleSuspend();
				this.idleTimer = setTimeout(() => {
					this.idleTimer = void 0;
					if (this.context?.state === "running") this.context.suspend();
				}, Math.max(0, delaySeconds) * 1e3);
			}
			/** Cancel a pending idle suspend. */
			clearIdleSuspend() {
				if (this.idleTimer === void 0) return;
				clearTimeout(this.idleTimer);
				this.idleTimer = void 0;
			}
		};
		/** Clamp a volume candidate to [0, 1] (0–100%); the loudness boost is applied
		*  separately on the Web Audio chain, so the slider never needs to exceed 1. */
		function clampVolume(volume) {
			return Math.min(1, Math.max(0, volume));
		}
		// src/raise-route.ts
		/**
		* The one name both halves of this plugin share: the host route a desktop page
		* calls to ask for a window raise. It lives apart from the host implementation
		* because the browser bundle must not pull in `node:child_process`.
		*/
		/** Raise route pathname; the shell serves only `/`, `/index.html` and `/assets/*` itself. */
		const RAISE_ROUTE = "/__session-notification/raise";
		// src/client/browser-notify.ts
		/**
		* Browser `Notification` API wrapper. Every call is guarded so non-browser
		* or permission-less environments degrade to a no-op instead of throwing.
		*/
		/** Tag prefix shared by every alert from this plugin. */
		const NOTIFICATION_TAG_PREFIX = "dsh-reply-notify";
		/**
		* Live notifications kept referenced until they close: a click handler is a
		* property of the JS wrapper, so letting it be collected can swallow the
		* activation (the platform side only knows the notification id).
		*/
		const liveNotifications = /* @__PURE__ */ new Set();
		/** The current notification permission state. */
		function browserPermission() {
			if (typeof Notification === "undefined") return "unsupported";
			return Notification.permission;
		}
		/**
		* Request notification permission. A 'default' state triggers the browser's
		* permission prompt — call from a user gesture (the settings toggle click).
		* @returns the resulting permission state.
		*/
		async function requestBrowserPermission() {
			if (typeof Notification === "undefined") return "unsupported";
			let permission = Notification.permission;
			if (permission === "default") permission = await Notification.requestPermission();
			return permission;
		}
		/** Schemes a native notification layer can fetch an icon from. */
		const ICON_URL_SCHEME = /^(?:https?|blob):/i;
		/**
		* A `data:` icon is usable only when it carries a raster image: native
		* notification layers decode bitmaps and never rasterize SVG documents.
		*/
		const RASTER_DATA_ICON = /^data:image\/(?!svg)/i;
		/** One declared icon link, or undefined when absent or unusable natively. */
		function iconUrlOf(link) {
			if (link === null || link.href.length === 0) return void 0;
			if (ICON_URL_SCHEME.test(link.href)) return link.href;
			return RASTER_DATA_ICON.test(link.href) ? link.href : void 0;
		}
		/**
		* Whether this page runs inside the dsh desktop (Electron) shell. The official
		* client code detects it the same way (`dshDesktop` comes from the desktop
		* preload); the main frame always carries it.
		*/
		function isDesktopShell() {
			return typeof globalThis !== "undefined" && "dshDesktop" in globalThis;
		}
		/** Window methods that can take a minimized desktop window back into view. */
		const RAISE_METHODS = [
			"raise",
			"restore",
			"show",
			"focus"
		];
		/**
		* The desktop shell's raise-the-window entry, if this shell build exposes one.
		* Restoring a minimized window is main-process work, so a page can only request
		* it. The shell has not settled on a name, so every raise method its window
		* entry exposes runs, in the order above: `raise` means the entry does the whole
		* job by itself, and `restore` → `show` → `focus` mirrors what the shell does
		* internally. `focus` alone is not a raise — it leaves a minimized window
		* minimized — so an entry carrying nothing else does not count, and the click
		* goes through the host relaunch instead.
		* @returns a promise of the raise, or undefined off the desktop shell.
		*/
		function desktopWindowRaise() {
			if (!isDesktopShell()) return void 0;
			const target = globalThis.dshDesktop?.window;
			const steps = RAISE_METHODS.map((method) => [method, target?.[method]]).filter((entry) => typeof entry[1] === "function");
			if (steps.length === 0 || steps.every(([method]) => method === "focus")) return raiseThroughHost;
			return async () => {
				for (const [, step] of steps) await step.call(target);
			};
		}
		/**
		* Raise the desktop window through the plugin's own host half
		* (`../desktop-raise.ts`): the host re-launches the application binary, and the
		* shell's single-instance lock turns that launch into `restore` → `show` →
		* `focus` on the running app. Skipped when the page already has focus, since
		* then there is nothing to raise; a refused or failed request is not reported
		* because the navigation below does not depend on it.
		*/
		function raiseThroughHost() {
			if (document.hasFocus()) return Promise.resolve();
			window.focus();
			return fetch(RAISE_ROUTE, {
				method: "POST",
				keepalive: true
			}).then(() => void 0);
		}
		/**
		* Resolve the current page's own icon (favicon) as an absolute URL, preferring
		* the largest declared one (`apple-touch-icon` over `rel=icon`). `link.href`
		* is the resolved absolute URL, so relative favicon paths need no base work.
		* @returns the icon URL, or undefined when the page declares none.
		*/
		function pageIconUrl() {
			if (typeof document === "undefined") return void 0;
			return iconUrlOf(document.querySelector("link[rel=\"apple-touch-icon\"]")) ?? iconUrlOf(document.querySelector("link[rel~=\"icon\"]"));
		}
		/**
		* Show one system notification, carrying the page's own icon (favicon).
		* Notifications are tagged so a burst of the same kind collapses into a
		* single OS-level card, and `renotify` makes that collapse re-alert instead
		* of updating the card silently (the Windows/Chromium behaviour). Suppressed
		* notifications log the reason (missing API, missing permission, constructor
		* failure) so a silent "no notification" is diagnosable from the console
		* instead of being swallowed; an icon the browser cannot rasterize falls back
		* to an icon-less notification rather than dropping the alert.
		* @param title - notification title.
		* @param body - notification body.
		* @param tag - collapse key; alerts of one kind share it, kinds differ.
		* @param onActivate - click action, run after the page is focused (the client
		* wiring navigates to the event's session here).
		* @param onMissed - optional fallback when the desktop shell silently drops the
		* toast (no show event within two seconds) or reports an error.
		* @returns whether a notification was actually shown.
		*/
		function showBrowserNotification(title, body, tag = NOTIFICATION_TAG_PREFIX, onActivate, onMissed) {
			if (typeof Notification === "undefined") {
				console.warn("[dsh-session-notification] browser Notification API is unavailable (insecure context or unsupported browser)");
				return false;
			}
			if (Notification.permission !== "granted") {
				console.warn(`[dsh-session-notification] browser notification suppressed: permission is "${Notification.permission}"`);
				return false;
			}
			/** Focus the page, run the caller's navigation, then dismiss the card. */
			const activate = (notification) => {
				liveNotifications.add(notification);
				const forget = () => {
					liveNotifications.delete(notification);
				};
				if (typeof notification.addEventListener === "function") notification.addEventListener("close", forget, { once: true });
				notification.onclick = () => {
					forget();
					const finish = () => {
						try {
							onActivate?.();
						} catch (error) {
							console.warn("[dsh-session-notification] notification click action failed", error);
						}
						notification.close();
					};
					const raise = desktopWindowRaise();
					if (raise === void 0) {
						window.focus();
						finish();
						return;
					}
					raise().then(finish, (error) => {
						console.warn("[dsh-session-notification] the desktop window raise failed", error);
						finish();
					});
				};
			};
			const armMissedFallback = (notification) => {
				if (onMissed === void 0) return;
				let settled = false;
				const timer = setTimeout(() => {
					if (settled) return;
					settled = true;
					try {
						notification.close();
					} catch {}
					onMissed();
				}, 2e3);
				const settle = () => {
					settled = true;
					clearTimeout(timer);
				};
				notification.addEventListener("show", settle, { once: true });
				notification.addEventListener("close", settle, { once: true });
				notification.addEventListener("error", () => {
					if (settled) return;
					settle();
					onMissed();
				}, { once: true });
			};
			const icon = pageIconUrl();
			const options = {
				body,
				tag,
				renotify: true,
				...isDesktopShell() ? { silent: true } : {},
				...icon === void 0 ? {} : { icon }
			};
			try {
				const notification = new Notification(title, options);
				activate(notification);
				armMissedFallback(notification);
				return true;
			} catch (error) {
				if (icon !== void 0) try {
					const notification = new Notification(title, {
						body,
						tag,
						renotify: true
					});
					activate(notification);
					armMissedFallback(notification);
					console.warn("[dsh-session-notification] page icon was rejected; notification shown without it", error);
					return true;
				} catch (_secondFailure) {
					console.warn("[dsh-session-notification] Notification constructor failed; check the browser/OS notification settings", _secondFailure);
					return false;
				}
				console.warn("[dsh-session-notification] Notification constructor failed; check the browser/OS notification settings", error);
				return false;
			}
		}
		// src/client/custom-audio.ts
		/** localStorage key for the custom-sound map. */
		const STORAGE_KEY = "dsh-session-notification.customSounds";
		/** Read the whole custom-sound map from localStorage. */
		function readCustomSounds() {
			if (typeof localStorage === "undefined") return {};
			try {
				const raw = localStorage.getItem(STORAGE_KEY);
				if (raw === null) return {};
				const parsed = JSON.parse(raw);
				if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
				return parsed;
			} catch (_corruptEntry) {
				return {};
			}
		}
		/** Read one kind's custom sound data URL (undefined = none). */
		function readCustomSound(kind) {
			const url = readCustomSounds()[kind];
			return url !== void 0 && url.length > 0 ? url : void 0;
		}
		/** Persist one kind's custom sound (null removes it). */
		function writeCustomSound(kind, dataUrl) {
			if (typeof localStorage === "undefined") return;
			localStorage.setItem(STORAGE_KEY, JSON.stringify(withCustomSound(readCustomSounds(), kind, dataUrl)));
		}
		/** The sound map with one entry replaced (pure helper for store mirrors). */
		function withCustomSound(current, kind, dataUrl) {
			const next = { ...current };
			if (dataUrl === null) delete next[kind];
			else next[kind] = dataUrl;
			return next;
		}
		/** Read a picked audio file as a data URL (the stored custom-sound form). */
		function readFileAsDataUrl(file) {
			return new Promise((resolve, reject) => {
				const reader = new FileReader();
				reader.onload = () => {
					const result = reader.result;
					if (typeof result === "string") resolve(result);
					else reject(/* @__PURE__ */ new Error("audio file read produced no data URL"));
				};
				reader.onerror = () => {
					reject(reader.error ?? /* @__PURE__ */ new Error("audio file read failed"));
				};
				reader.readAsDataURL(file);
			});
		}
		// src/client/notification-service.ts
		/** Compact currency label appended to the task title, e.g. `¥0.1219`. */
		function formatNotificationCost(cost) {
			if (cost === void 0 || typeof cost.amount !== "number" || !Number.isFinite(cost.amount)) return "";
			const currency = typeof cost.currency === "string" && cost.currency.length > 0 ? cost.currency : "USD";
			const digits = typeof cost.decimals === "number" && Number.isFinite(cost.decimals) ? Math.min(10, Math.max(0, Math.round(cost.decimals))) : 4;
			const symbol = {
				CNY: "¥",
				USD: "$",
				EUR: "€",
				GBP: "£",
				JPY: "¥",
				HKD: "HK$",
				TWD: "NT$"
			}[currency];
			return symbol === void 0 ? `${currency} ${cost.amount.toFixed(digits)}` : `${symbol}${cost.amount.toFixed(digits)}`;
		}
		function clockMinutes(value) {
			const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
			if (match === null) return void 0;
			return Number(match[1]) * 60 + Number(match[2]);
		}
		/**
		* Whether a local-time instant is inside a quiet-hours window. Windows that
		* cross midnight (start > end) include each evening and each following morning.
		* Missing/invalid values or an empty window never suppress an alert.
		*/
		function isQuietHours(now, start, end) {
			const from = clockMinutes(start);
			const to = clockMinutes(end);
			if (from === void 0 || to === void 0 || from === to) return false;
			const current = now.getHours() * 60 + now.getMinutes();
			return from < to ? current >= from && current < to : current >= from || current < to;
		}
		/**
		* Classifies session lifecycle edges into notification events. Running
		* true→false transitions arm a classification (completed vs failed) after the
		* settle window; a pending-interaction arrival raises the question/permission
		* kinds (observed through the uiSession pending map). A session that was
		* already idle when observation started raises nothing.
		*/
		var NotificationEngine = class {
			ports;
			prevRunning = /* @__PURE__ */ new Map();
			runs = /* @__PURE__ */ new Map();
			settling = /* @__PURE__ */ new Set();
			pendingKeys = /* @__PURE__ */ new Map();
			/** Completions held back until every descendant subagent has finished. */
			heldCompletions = /* @__PURE__ */ new Map();
			/** Notification scope. Defaults to the durable default; wiring syncs it. */
			mode = "main-wait";
			/** @param ports - injected readers and sink. */
			constructor(ports) {
				this.ports = ports;
			}
			/** Update the notification scope (which sessions alert, subagent wait). */
			setNotificationMode(mode) {
				const previous = this.mode;
				this.mode = mode;
				if (mode !== "all") this.forgetSubagents();
				if (previous === "main-wait" && mode !== "main-wait") this.releaseHeld();
			}
			/** Emit every held completion whose descendants have all settled. */
			releaseHeld() {
				for (const [id, detail] of [...this.heldCompletions]) {
					if (this.ports.hasUnfinishedWork?.(id) === true) {
						this.heldCompletions.delete(id);
						continue;
					}
					if (this.waitsFor(id)) continue;
					this.heldCompletions.delete(id);
					this.ports.emit({
						kind: "completed",
						sessionId: id,
						title: this.ports.titleOf(id),
						detail
					});
				}
			}
			/** Whether one session should stay silent (subagents under a main-only mode). */
			silenced(id) {
				return this.mode !== "all" && this.ports.isSubagent(id);
			}
			/** Whether one completion must wait for its still-running descendants. */
			waitsFor(id) {
				return this.mode === "main-wait" && this.ports.hasRunningDescendants(id);
			}
			/** Drop tracking state for every subagent session (subagents were silenced). */
			forgetSubagents() {
				for (const id of /* @__PURE__ */ new Set([
					...this.prevRunning.keys(),
					...this.runs.keys(),
					...this.pendingKeys.keys()
				])) {
					if (!this.ports.isSubagent(id)) continue;
					this.prevRunning.delete(id);
					this.runs.delete(id);
					this.pendingKeys.delete(id);
				}
			}
			/**
			* Process one sessions-list snapshot (called on every list change).
			* @param sessions - the latest list snapshot.
			*/
			observe(sessions) {
				const seen = /* @__PURE__ */ new Set();
				for (const summary of Object.values(sessions.byId)) {
					const id = summary.id;
					seen.add(id);
					if (this.silenced(id)) {
						this.prevRunning.delete(id);
						this.runs.delete(id);
						this.pendingKeys.delete(id);
						continue;
					}
					const prevRunning = this.prevRunning.get(id) ?? false;
					if (prevRunning && !summary.running) this.settleRun(id);
					else if (!prevRunning && summary.running) this.armRun(id);
					this.prevRunning.set(id, summary.running);
				}
				for (const id of this.prevRunning.keys()) if (!seen.has(id)) {
					this.prevRunning.delete(id);
					this.runs.delete(id);
					this.pendingKeys.delete(id);
					this.heldCompletions.delete(id);
				}
				this.releaseHeld();
			}
			/**
			* Establish the baseline before live observation: record every session's
			* current running bit and arm runs already in progress, but raise nothing —
			* idle sessions that predate the plugin raise no notification.
			* @param sessions - the first list snapshot.
			*/
			seed(sessions) {
				for (const summary of Object.values(sessions.byId)) {
					const id = summary.id;
					if (this.silenced(id)) continue;
					this.prevRunning.set(id, summary.running);
					if (summary.running) this.armRun(id);
				}
			}
			/**
			* Process one uiSession pending-interactions snapshot. A session entering
			* the map (or replacing its interaction — a new key, or a kind switch)
			* raises the question/permission kind; leaving the map raises nothing.
			* @param pending - current effective pending interaction per session.
			*/
			observePending(pending) {
				for (const [id, facts] of pending) {
					if (this.silenced(id)) {
						this.pendingKeys.delete(id);
						continue;
					}
					if (this.pendingKeys.get(id) !== facts.key) this.raise(facts.kind, id, facts.detail);
					this.pendingKeys.set(id, facts.key);
				}
				for (const id of this.pendingKeys.keys()) if (!pending.has(id)) this.pendingKeys.delete(id);
			}
			/** Capture the pre-run failure baseline when a run starts. */
			armRun(id) {
				this.heldCompletions.delete(id);
				const detail = this.ports.detailOf(id);
				this.runs.set(id, {
					baselineErrorSeq: detail?.maxTurnErrorSeq ?? 0,
					baselineAgentError: detail?.lastAgentError ?? null
				});
			}
			/** Classify a finished run after the settle window (completed vs failed). */
			async settleRun(id) {
				const run = this.runs.get(id);
				if (run === void 0 || this.settling.has(id)) return;
				this.runs.delete(id);
				this.settling.add(id);
				try {
					await this.ports.settle();
					if (this.runs.has(id)) return;
					if (this.silenced(id)) {
						this.prevRunning.delete(id);
						return;
					}
					let detail;
					try {
						detail = this.ports.detailWithin === void 0 ? this.ports.detailOf(id) : await this.ports.detailWithin(id);
					} catch {
						detail = this.ports.detailOf(id);
					}
					const failed = detail !== void 0 && (detail.maxTurnErrorSeq > run.baselineErrorSeq || detail.finalText === "" && detail.lastAgentError !== null && detail.lastAgentError !== run.baselineAgentError);
					const message = failed ? detail?.failureMessage ?? detail?.lastAgentError ?? "" : detail?.finalText ?? "";
					if (failed) {
						this.heldCompletions.delete(id);
						this.ports.emit({
							kind: "failed",
							sessionId: id,
							title: this.ports.titleOf(id),
							detail: message
						});
						return;
					}
					if (this.ports.hasUnfinishedWork?.(id) === true) return;
					if (this.waitsFor(id)) {
						this.heldCompletions.set(id, message);
						return;
					}
					this.ports.emit({
						kind: "completed",
						sessionId: id,
						title: this.ports.titleOf(id),
						detail: message
					});
				} finally {
					this.settling.delete(id);
				}
			}
			/** The run's latest user message, else the first-prompt session title. */
			label(id, detail) {
				const text = truncateTitle(detail?.lastUserText ?? "");
				return text.length > 0 ? text : this.ports.titleOf(id);
			}
			/** Raise the question/permission kind on a pending-interaction arrival. */
			raise(kind, id, detail) {
				this.ports.emit({
					kind: kind === "approval" ? "permission" : "question",
					sessionId: id,
					title: this.ports.titleOf(id),
					detail
				});
			}
		};
		/**
		* Project one session's lifecycle + chat snapshots into the engine's
		* {@link SessionDetail}. The final completion text is the joined text of the
		* last assistant step (the chat view's `assistant-step` node) that carries
		* any; the run's subject is the latest human user message, so a notice names
		* the request it answered instead of the first-prompt session title. Failure
		* classification reads the chat view's turn-error nodes, and the session's
		* host agent-error only where no assistant text landed. An absent chat target
		* (session not opened) yields no turn-error, final-text, or user-message
		* facts, never a throw.
		* @param session - the session lifecycle snapshot (session-controller).
		* @param chat - the session's chat view snapshot, when one is materialized.
		* @returns the derived detail.
		*/
		function sessionDetailOf(session, chat) {
			let maxTurnErrorSeq = 0;
			let failureMessage = null;
			let finalText = "";
			let lastUserText = "";
			if (chat !== void 0) {
				for (const node of chat.nodes.values()) if (node.kind === "turn-error") {
					const data = node.data;
					if (data.seq > maxTurnErrorSeq) {
						maxTurnErrorSeq = data.seq;
						failureMessage = data.message;
					}
				} else if (node.kind === "assistant-step") {
					const text = node.data.blocks.filter((block) => block.kind === "text").map((block) => block.text).join("");
					if (text.length > 0) finalText = text;
				} else if (node.kind === "user") {
					const data = node.data;
					if (data.source?.kind === "user") lastUserText = data.content.filter((block) => block.type === "text" && block.text !== void 0).map((block) => block.text).join("");
				}
			}
			return {
				maxTurnErrorSeq,
				failureMessage,
				lastAgentError: session.lastAgentError,
				finalText,
				lastUserText
			};
		}
		/** Cap the notification subject (a user message can be a whole paragraph). */
		function truncateTitle(text, max = 60) {
			const collapsed = text.replace(/\s+/g, " ").trim();
			if (collapsed.length <= max) return collapsed;
			return `${collapsed.slice(0, max - 1)}…`;
		}
		/** Cap the detail text shown in a notification. */
		function truncateDetail(text, max = 160) {
			if (text.length <= max) return text;
			return `${text.slice(0, max - 1)}…`;
		}
		/**
		* Applies the durable preferences to one classified event. The session you
		* are reading stays quiet by default; `currentNotificationMode` widens that
		* (`unfocused` also alerts once another application is in front, `always`
		* alerts regardless). Every other session alerts whenever you are away from
		* it: the kind's effective sound plays when sound is enabled, and a system
		* notification shows when browser notifications are enabled.
		*/
		var NotificationDispatcher = class {
			deps;
			/** @param deps - injected readers and sinks. */
			constructor(deps) {
				this.deps = deps;
			}
			/**
			* Dispatch one event.
			* @param event - the classified event.
			*/
			dispatch(event) {
				const settings = this.deps.settings();
				const type = settings.types[event.kind];
				if (!type.enabled) return;
				if (settings.mutedSessions.includes(event.sessionId)) return;
				const isCurrent = this.deps.isCurrent(event.sessionId);
				const mode = settings.currentNotificationMode;
				const away = this.deps.isHidden() || mode === "unfocused" && this.deps.hasFocus?.() === false;
				if (isCurrent && !away && mode !== "always") return;
				if (settings.quietHoursEnabled && event.kind !== "permission" && isQuietHours(/* @__PURE__ */ new Date(), settings.quietHoursStart, settings.quietHoursEnd)) return;
				const costLabel = formatNotificationCost(event.cost);
				const title = costLabel.length > 0 ? `${event.title} · ${costLabel}` : event.title;
				const template = this.deps.t(`notify.${event.status ?? event.kind}.body`);
				const detail = truncateDetail(event.detail);
				const model = event.model !== void 0 && event.model.trim().length > 0 ? event.model.trim() : this.deps.t("notify.fallbackModel");
				const summary = template.replaceAll("{model}", model).replaceAll("{title}", event.title);
				const body = detail.length > 0 ? `${summary}\n${detail}` : summary;
				if (settings.soundEnabled) {
					if (type.sound === "custom") {
						const customUrl = this.deps.customSoundOf(event.kind);
						if (customUrl !== void 0) this.deps.playSound("custom", customUrl);
					} else if (type.sound !== "none") this.deps.playSound(type.sound);
				}
				if (settings.webhookEnabled && settings.webhookUrl.trim().length > 0) this.deps.sendPush?.({
					title,
					body,
					kind: event.kind,
					sessionId: event.sessionId
				});
				if (!settings.browserEnabled) return;
				if (this.deps.showAlert !== void 0) this.deps.showAlert(title, body, event.kind, event.sessionId, event.approval);
				else this.deps.showBrowser(title, body, `${NOTIFICATION_TAG_PREFIX}:${event.kind}`, event.sessionId);
			}
		};
		// src/client/in-app.ts
		let root;
		let dismissTimer;
		let keyListener;
		const STYLE_ID = "dsh-reply-notify-in-app-style";
		const CSS = `
.dsh-rn2-toast,.dsh-rn2-banner{position:fixed;display:flex;align-items:flex-start;gap:11px;padding:13px;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l1);border-radius:14px;color:var(--dsw-alias-label-primary);z-index:2147483000;box-sizing:border-box}
.dsh-rn2-toast{top:54px;right:16px;width:min(340px,calc(100vw - 32px));animation:dsh-rn2-slide .28s cubic-bezier(.2,.8,.2,1)}
.dsh-rn2-banner{left:50%;bottom:18px;transform:translateX(-50%);width:min(480px,calc(100vw - 32px));align-items:center;padding:10px 12px 10px 13px;animation:dsh-rn2-banner-in .3s cubic-bezier(.2,.8,.2,1)}
.dsh-rn2-icon{flex:none;width:28px;height:28px;border-radius:50%;border:1.5px solid var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;box-sizing:border-box}
.dsh-rn2-icon.warn{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}
.dsh-rn2-banner .dsh-rn2-icon{width:24px;height:24px;font-size:12px}
.dsh-rn2-body{flex:1;min-width:0}
.dsh-rn2-title{font-size:13.5px;font-weight:700;margin:0 0 3px;overflow-wrap:anywhere}
.dsh-rn2-desc{font-size:12px;color:var(--dsw-alias-label-secondary);margin:0;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;max-height:170px;overflow:auto}
.dsh-rn2-actions{display:flex;gap:7px;margin-top:9px}
.dsh-rn2-banner .dsh-rn2-actions{margin-top:0;flex:none}
.dsh-rn2-btn{font:inherit;font-size:12px;padding:5px 11px;border-radius:8px;cursor:pointer;background:transparent;color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2)}
.dsh-rn2-btn:hover{border-color:var(--dsw-alias-brand-primary)}
.dsh-rn2-btn:focus-visible,.dsh-rn2-close:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dsh-rn2-close{border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:14px;line-height:1;padding:2px 4px;border-radius:6px;flex:none}
.dsh-rn2-close:hover{color:var(--dsw-alias-label-primary)}
.dsh-rn2-backdrop{position:fixed;inset:0;z-index:2147483000;background:color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent);display:flex;align-items:center;justify-content:center;animation:dsh-rn2-fade .2s}
.dsh-rn2-modal{width:min(400px,calc(100vw - 32px));padding:24px 22px 18px;text-align:center;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:18px;color:var(--dsw-alias-label-primary);animation:dsh-rn2-pop .26s cubic-bezier(.2,.8,.2,1);box-sizing:border-box}
.dsh-rn2-modal .dsh-rn2-icon{width:44px;height:44px;font-size:21px;margin:0 auto 12px}
.dsh-rn2-modal .dsh-rn2-title{font-size:16px;margin-bottom:6px}
.dsh-rn2-modal .dsh-rn2-desc{text-align:left}
.dsh-rn2-modal-actions{display:flex;gap:10px;justify-content:center;margin-top:18px}
@keyframes dsh-rn2-slide{from{opacity:0;transform:translateX(22px)}to{opacity:1;transform:translateX(0)}}
@keyframes dsh-rn2-banner-in{from{opacity:0;transform:translate(-50%,14px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes dsh-rn2-pop{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
@keyframes dsh-rn2-fade{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.dsh-rn2-toast,.dsh-rn2-banner,.dsh-rn2-backdrop,.dsh-rn2-modal{animation:none}}
`;
		function ensureRoot() {
			if (document.getElementById(STYLE_ID) === null) {
				const style = document.createElement("style");
				style.id = STYLE_ID;
				style.textContent = CSS;
				document.head.appendChild(style);
			}
			if (root !== void 0 && root.isConnected) return root;
			root = document.createElement("div");
			root.id = "dsh-reply-notify-in-app";
			document.body.appendChild(root);
			return root;
		}
		/** Remove the current in-window alert and its timer/key listener. */
		function dismissInAppAlert() {
			if (dismissTimer !== void 0) {
				clearTimeout(dismissTimer);
				dismissTimer = void 0;
			}
			if (keyListener !== void 0) {
				document.removeEventListener("keydown", keyListener);
				keyListener = void 0;
			}
			root?.replaceChildren();
		}
		/**
		* Show one in-window alert, replacing the previous one.
		* @param style - toast, modal or banner presentation.
		* @param title - task title.
		* @param body - status and optional detail.
		* @param tone - success or warning accent.
		* @param labels - localized action labels.
		* @param onOpen - open the related DSH session.
		*/
		function showInAppAlert(style, title, body, tone, labels, onOpen, approval) {
			const host = ensureRoot();
			dismissInAppAlert();
			const isModal = style === "modal";
			const container = isModal ? document.createElement("div") : document.createElement("div");
			if (isModal) container.className = "dsh-rn2-backdrop";
			const card = document.createElement("div");
			card.className = isModal ? "dsh-rn2-modal" : `dsh-rn2-${style}`;
			if (!isModal) {
				card.setAttribute("role", "status");
				card.setAttribute("aria-live", "polite");
			} else {
				card.setAttribute("role", "dialog");
				card.setAttribute("aria-modal", "true");
				card.setAttribute("aria-label", title);
			}
			const icon = document.createElement("div");
			icon.className = `dsh-rn2-icon${tone === "warning" ? " warn" : ""}`;
			icon.setAttribute("aria-hidden", "true");
			icon.textContent = tone === "warning" ? "!" : "✓";
			const text = document.createElement("div");
			text.className = "dsh-rn2-body";
			const heading = document.createElement("div");
			heading.className = "dsh-rn2-title";
			heading.textContent = title;
			const desc = document.createElement("p");
			desc.className = "dsh-rn2-desc";
			desc.textContent = body;
			text.append(heading, desc);
			const actions = document.createElement("div");
			actions.className = isModal ? "dsh-rn2-modal-actions" : "dsh-rn2-actions";
			const view = document.createElement("button");
			view.type = "button";
			view.className = "dsh-rn2-btn";
			view.textContent = labels.view;
			view.addEventListener("click", () => {
				dismissInAppAlert();
				onOpen();
			});
			const ok = document.createElement("button");
			ok.type = "button";
			ok.className = "dsh-rn2-btn";
			ok.textContent = labels.ok;
			ok.addEventListener("click", dismissInAppAlert);
			actions.append(view, ok);
			if (approval !== void 0) {
				let busy = false;
				const reject = document.createElement("button");
				reject.type = "button";
				reject.className = "dsh-rn2-btn";
				reject.textContent = approval.rejectLabel;
				const allow = document.createElement("button");
				allow.type = "button";
				allow.className = "dsh-rn2-btn";
				allow.textContent = approval.allowLabel;
				const controls = [
					view,
					ok,
					reject,
					allow
				];
				const decide = (run) => {
					if (busy) return;
					busy = true;
					for (const control of controls) control.disabled = true;
					run().then(() => {
						dismissInAppAlert();
					}, () => {
						busy = false;
						for (const control of controls) control.disabled = false;
					});
				};
				reject.addEventListener("click", () => {
					decide(approval.onReject);
				});
				allow.addEventListener("click", () => {
					decide(approval.onAllow);
				});
				actions.append(reject, allow);
			}
			text.append(actions);
			card.append(icon, text);
			if (isModal) {
				container.append(card);
				container.addEventListener("click", (event) => {
					if (event.target === container) dismissInAppAlert();
				});
			} else if (approval === void 0) {
				container.append(card);
				const close = document.createElement("button");
				close.type = "button";
				close.className = "dsh-rn2-close";
				close.setAttribute("aria-label", labels.close);
				close.textContent = "×";
				close.addEventListener("click", dismissInAppAlert);
				card.append(close);
			}
			host.replaceChildren(container);
			if (isModal) {
				keyListener = (event) => {
					if (event.key === "Escape") dismissInAppAlert();
				};
				document.addEventListener("keydown", keyListener);
			} else dismissTimer = setTimeout(dismissInAppAlert, style === "banner" ? 8e3 : 6e3);
			if (isModal) view.focus({ preventScroll: true });
		}
		// src/client/settings-store.ts
		/**
		* Notifications settings section store: a mirror of the plugin's
		* browser-local preferences scope, plus the write actions the section's
		* inject face exposes. The slot renderer owns the store instance and hands
		* its bound actions to the inject factory (the ui-theme row pattern); the
		* apply world syncs accepted scope snapshots through those actions. Component
		* reads go through `useStore`.
		*/
		/**
		* Declares the Notifications section state and write surface.
		* @returns the store handle.
		*/
		function createNotificationsStore() {
			return (0, _deepseek_ai_dsh_client_store.defineStore)({
				init: () => ({
					status: "loading",
					writable: false,
					settings: DEFAULT_NOTIFICATION_SETTINGS,
					permission: browserPermission(),
					customSounds: readCustomSounds(),
					sessions: []
				}),
				actions: {
					adopt: (draft, snapshot) => {
						draft.status = snapshot.status;
						draft.writable = snapshot.writable;
						if (snapshot.status === "ready" && snapshot.value !== void 0) draft.settings = snapshot.value;
					},
					setAlertStyle: (draft, style) => {
						draft.settings = {
							...draft.settings,
							alertStyle: style
						};
					},
					setBrowserEnabled: (draft, enabled) => {
						draft.settings = {
							...draft.settings,
							browserEnabled: enabled
						};
					},
					setCurrentNotificationMode: (draft, mode) => {
						draft.settings = {
							...draft.settings,
							currentNotificationMode: mode
						};
					},
					setNotificationMode: (draft, mode) => {
						draft.settings = {
							...draft.settings,
							notificationMode: mode
						};
					},
					setShowTurnCost: (draft, show) => {
						draft.settings = {
							...draft.settings,
							showTurnCost: show
						};
					},
					setWebhookEnabled: (draft, enabled) => {
						draft.settings = {
							...draft.settings,
							webhookEnabled: enabled
						};
					},
					setWebhookUrl: (draft, url) => {
						draft.settings = {
							...draft.settings,
							webhookUrl: url
						};
					},
					setRepeatReminderMinutes: (draft, minutes) => {
						draft.settings = {
							...draft.settings,
							repeatReminderMinutes: minutes
						};
					},
					setQuietHoursEnabled: (draft, enabled) => {
						draft.settings = {
							...draft.settings,
							quietHoursEnabled: enabled
						};
					},
					setQuietHoursStart: (draft, value) => {
						draft.settings = {
							...draft.settings,
							quietHoursStart: value
						};
					},
					setQuietHoursEnd: (draft, value) => {
						draft.settings = {
							...draft.settings,
							quietHoursEnd: value
						};
					},
					setInlineApproval: (draft, enabled) => {
						draft.settings = {
							...draft.settings,
							inlineApproval: enabled
						};
					},
					setMutedSessions: (draft, ids) => {
						draft.settings = {
							...draft.settings,
							mutedSessions: ids
						};
					},
					setSessions: (draft, sessions) => {
						draft.sessions = sessions;
					},
					setSoundEnabled: (draft, enabled) => {
						draft.settings = {
							...draft.settings,
							soundEnabled: enabled
						};
					},
					setVolume: (draft, volume) => {
						draft.settings = {
							...draft.settings,
							volume
						};
					},
					setType: (draft, kind, patch) => {
						draft.settings = {
							...draft.settings,
							types: {
								...draft.settings.types,
								[kind]: {
									...draft.settings.types[kind],
									...patch
								}
							}
						};
					},
					setPermission: (draft, permission) => {
						draft.permission = permission;
					},
					setCustomSound: (draft, kind, dataUrl) => {
						draft.customSounds = withCustomSound(draft.customSounds, kind, dataUrl);
					}
				}
			});
		}
		// \0dsh-css:C:\Users\Y\Documents\deepseek-harness\default-workspace\plugins\reply-notify\src\client\NotificationsSection.module.css.mjs
		const css = ".Sjfqsa_section{max-width:720px;color:var(--dsw-alias-label-primary);flex-direction:column;gap:12px;display:flex}.Sjfqsa_title{color:var(--dsw-alias-label-primary);margin:0;font-size:18px;font-weight:600;line-height:28px}.Sjfqsa_intro{color:var(--dsw-alias-label-tertiary);margin:0;font-size:14px;line-height:22px}.Sjfqsa_rows{flex-direction:column;margin:8px 0 0;padding:0;list-style:none;display:flex}.Sjfqsa_row{border-bottom:1px solid var(--dsw-alias-border-l2);flex-wrap:wrap;align-items:center;gap:8px;padding:16px 0;display:flex}.Sjfqsa_row:last-child{border-bottom:none}.Sjfqsa_rowIcon{color:var(--dsw-alias-label-tertiary);flex:none}.Sjfqsa_rowText{flex-direction:column;flex:180px;gap:4px;min-width:0;display:flex}.Sjfqsa_rowTitle{color:var(--dsw-alias-label-primary);font-size:14px;font-weight:400;line-height:22px}.Sjfqsa_desc{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.Sjfqsa_rowActions{align-items:center;gap:6px;margin-left:auto;display:inline-flex}.Sjfqsa_urlInput{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);width:min(360px,42vw);height:28px;color:var(--dsw-alias-label-primary);font:inherit;box-sizing:border-box;border-radius:8px;padding:0 10px;font-size:12px;line-height:18px}.Sjfqsa_urlInput:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3);outline:none}.Sjfqsa_permissionState{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}.Sjfqsa_selector:focus-visible,.Sjfqsa_slider:focus-visible,.Sjfqsa_switch:focus-visible{box-shadow:0 0 0 2px var(--dsw-alias-border-l3);outline:none}.Sjfqsa_selector{background:var(--dsw-alias-bg-module-platform);height:28px;font:inherit;color:var(--dsw-alias-label-primary);cursor:pointer;border:none;border-radius:14px;align-items:center;gap:8px;padding:0 10px;font-size:12px;line-height:18px;display:inline-flex}.Sjfqsa_selector:hover{background:var(--dsw-alias-interactive-bg-hover)}.Sjfqsa_chevron{flex:none}.Sjfqsa_switch{cursor:pointer;background:0 0;border:0;border-radius:0;flex:none;justify-content:center;align-items:center;width:32px;height:20px;padding:0;display:inline-flex}.Sjfqsa_switchTrack{background:var(--dsw-alias-border-l2);width:28px;height:16px;transition:background-color .12s var(--ds-ease-in-out);border-radius:8px;flex:none;display:inline-block;position:relative}.Sjfqsa_switchThumb{background:var(--dsw-alias-bg-layer-1);width:12px;height:12px;transition:transform .12s var(--ds-ease-in-out);border-radius:50%;position:absolute;top:2px;left:2px}.Sjfqsa_switchTrack[data-on=true]{background:var(--dsw-alias-state-business-primary)}.Sjfqsa_switchTrack[data-on=true] .Sjfqsa_switchThumb{transform:translate(12px)}.Sjfqsa_volumeControl{align-items:center;gap:8px;display:inline-flex}.Sjfqsa_slider{cursor:pointer;touch-action:none;width:140px;height:20px;position:relative}.Sjfqsa_sliderRail{background:var(--dsw-alias-border-l2);border-radius:2px;height:4px;position:absolute;top:50%;left:0;right:0;transform:translateY(-50%)}.Sjfqsa_sliderFill{background:var(--dsw-alias-state-business-primary);border-radius:2px;height:4px;position:absolute;top:50%;left:0;transform:translateY(-50%)}.Sjfqsa_sliderThumb{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:50%;width:14px;height:14px;position:absolute;top:50%;transform:translate(-50%,-50%)}.Sjfqsa_volumeValue{min-width:36px;color:var(--dsw-alias-label-tertiary);text-align:right;font-size:12px;line-height:18px}.Sjfqsa_fileInput{clip:rect(0 0 0 0);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}@media (prefers-reduced-motion:reduce){.Sjfqsa_switchTrack{transition:none}}";
		const tagId = "@local/dsh-reply-notify/NotificationsSection.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "@local/dsh-reply-notify";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var NotificationsSection_module_css_default = {
			"title": "Sjfqsa_title",
			"sliderThumb": "Sjfqsa_sliderThumb",
			"sliderRail": "Sjfqsa_sliderRail",
			"section": "Sjfqsa_section",
			"switchTrack": "Sjfqsa_switchTrack",
			"rows": "Sjfqsa_rows",
			"slider": "Sjfqsa_slider",
			"selector": "Sjfqsa_selector",
			"chevron": "Sjfqsa_chevron",
			"rowIcon": "Sjfqsa_rowIcon",
			"permissionState": "Sjfqsa_permissionState",
			"urlInput": "Sjfqsa_urlInput",
			"sliderFill": "Sjfqsa_sliderFill",
			"rowText": "Sjfqsa_rowText",
			"row": "Sjfqsa_row",
			"rowTitle": "Sjfqsa_rowTitle",
			"switchThumb": "Sjfqsa_switchThumb",
			"switch": "Sjfqsa_switch",
			"volumeControl": "Sjfqsa_volumeControl",
			"desc": "Sjfqsa_desc",
			"volumeValue": "Sjfqsa_volumeValue",
			"rowActions": "Sjfqsa_rowActions",
			"fileInput": "Sjfqsa_fileInput",
			"intro": "Sjfqsa_intro"
		};
		// src/client/NotificationsSection.tsx
		/**
		* Notifications settings section: the `settings.section` entry owned by the
		* notification plugin, in the settings-panel design language (models-page
		* vocabulary: 16/24 section title, 14/22 row names, 12/18 captions, capsule
		* controls). Master rows (browser notifications, sound, volume) plus one flat
		* hairline row per notification kind — each with an enable switch, the
		* kind's sound picker (the official Menu), a custom-audio upload, and a
		* preview button. All copy rides the standard locale seat; reads go through
		* `useStore`, business writes through the injected controller callbacks.
		*/
		/** Kind row metadata: icon, copy keys. */
		const KIND_ROWS = [
			{
				kind: "completed",
				Icon: _deepseek_ai_dsh_client_ui_primitives.IconCheckOutlineRegular,
				title: "type.completed.title",
				desc: "type.completed.desc"
			},
			{
				kind: "failed",
				Icon: _deepseek_ai_dsh_client_ui_primitives.IconWarningOutlineRegular,
				size: 14,
				title: "type.failed.title",
				desc: "type.failed.desc"
			},
			{
				kind: "question",
				Icon: _deepseek_ai_dsh_client_ui_primitives.IconQuestionOutlineRegular,
				title: "type.question.title",
				desc: "type.question.desc"
			},
			{
				kind: "permission",
				Icon: _deepseek_ai_dsh_client_ui_primitives.IconAgentPresetOutlineRegular,
				title: "type.permission.title",
				desc: "type.permission.desc"
			}
		];
		/** Sound menu entries: the four effects, Custom, then None. */
		const SOUND_OPTIONS = [
			...SOUND_IDS,
			"custom",
			"none"
		];
		/** Copy key for each sound id (type-safe dynamic lookup for the Menu). */
		const SOUND_KEY = {
			chime: "sound.chime",
			fault: "sound.fault",
			pop: "sound.pop",
			alert: "sound.alert",
			success: "sound.success",
			ding: "sound.ding",
			soft: "sound.soft",
			double: "sound.double",
			wood: "sound.wood",
			request: "sound.request",
			urgent: "sound.urgent",
			bell: "sound.bell",
			drop: "sound.drop",
			sweep: "sound.sweep",
			none: "sound.none",
			custom: "sound.custom"
		};
		/** Official switch: role=switch button with a track + thumb. */
		function Switch({ on, label, onChange }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: NotificationsSection_module_css_default.switch,
				role: "switch",
				"aria-checked": on,
				"aria-label": label,
				onClick: () => {
					onChange(!on);
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: NotificationsSection_module_css_default.switchTrack,
					"data-on": on || void 0,
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: NotificationsSection_module_css_default.switchThumb })
				})
			});
		}
		/**
		* Official-style volume slider (no native range input): a track with a
		* filled portion and a draggable thumb, driven by pointer and keyboard.
		* The range is 0–100%; the sound chain's fixed loudness boost (see
		* sounds.ts) makes 100% noticeably louder than before.
		*/
		function VolumeSlider({ value, label, onChange }) {
			const trackRef = (0, react.useRef)(null);
			const [dragging, setDragging] = (0, react.useState)(false);
			const valueFromClientX = (clientX) => {
				const rect = trackRef.current?.getBoundingClientRect();
				if (rect === void 0 || rect.width === 0) return value;
				const ratio = (clientX - rect.left) / rect.width;
				return Math.min(1, Math.max(0, ratio));
			};
			const commit = (clientX) => {
				onChange(Math.round(valueFromClientX(clientX) * 20) / 20);
			};
			const onPointerDown = (event) => {
				setDragging(true);
				event.currentTarget.setPointerCapture(event.pointerId);
				commit(event.clientX);
			};
			const onPointerMove = (event) => {
				if (dragging) commit(event.clientX);
			};
			const onKeyDown = (event) => {
				const step = .05;
				if (event.key === "ArrowRight" || event.key === "ArrowUp") {
					event.preventDefault();
					onChange(Math.min(1, value + step));
				} else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
					event.preventDefault();
					onChange(Math.max(0, value - step));
				} else if (event.key === "Home") {
					event.preventDefault();
					onChange(0);
				} else if (event.key === "End") {
					event.preventDefault();
					onChange(1);
				}
			};
			const percent = Math.round(value * 100);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: NotificationsSection_module_css_default.volumeControl,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					ref: trackRef,
					className: NotificationsSection_module_css_default.slider,
					role: "slider",
					"aria-label": label,
					"aria-valuemin": 0,
					"aria-valuemax": 100,
					"aria-valuenow": percent,
					tabIndex: 0,
					onPointerDown,
					onPointerMove,
					onPointerUp: () => {
						setDragging(false);
					},
					onPointerCancel: () => {
						setDragging(false);
					},
					onKeyDown,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: NotificationsSection_module_css_default.sliderRail,
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: NotificationsSection_module_css_default.sliderFill,
							style: { width: `${percent}%` },
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: NotificationsSection_module_css_default.sliderThumb,
							style: { left: `${percent}%` },
							"aria-hidden": "true"
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: NotificationsSection_module_css_default.volumeValue,
					children: [percent, "%"]
				})]
			});
		}
		/**
		* Render the Notifications settings section.
		* @param props - composed slot props.
		*/
		function NotificationsSection({ t, useStore, setBrowserEnabled, setAlertStyle, setCurrentNotificationMode, setNotificationMode, setShowTurnCost, setWebhookEnabled, setWebhookUrl, setRepeatReminderMinutes, setQuietHoursEnabled, setQuietHoursStart, setQuietHoursEnd, setInlineApproval, setMutedSessions, setSoundEnabled, setVolume, setType, testSound, requestPermission, testBrowserNotification, uploadCustomSound }) {
			const { settings, permission, customSounds, sessions } = useStore((state) => state);
			const muteOptions = [...sessions];
			for (const id of settings.mutedSessions) if (!muteOptions.some((option) => option.id === id)) muteOptions.push({
				id,
				title: id
			});
			const deniedLabel = permission === "denied" ? t("permission.denied") : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: NotificationsSection_module_css_default.section,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: NotificationsSection_module_css_default.title,
						children: t("section.title")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: NotificationsSection_module_css_default.intro,
						children: t("section.intro")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("ul", {
						className: NotificationsSection_module_css_default.rows,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("browser.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("browser.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: [
										settings.alertStyle === "system" && permission === "granted" && settings.browserEnabled && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
											variant: "outline",
											size: "sm",
											onClick: testBrowserNotification,
											children: t("test.send")
										}),
										settings.alertStyle === "system" && deniedLabel !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: NotificationsSection_module_css_default.permissionState,
											children: deniedLabel
										}),
										settings.alertStyle === "system" && permission === "unsupported" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: NotificationsSection_module_css_default.permissionState,
											children: t("permission.unsupported")
										}),
										settings.alertStyle === "system" && permission === "default" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
											variant: "outline",
											size: "sm",
											onClick: () => {
												requestPermission();
											},
											children: t("permission.request")
										}),
										settings.alertStyle === "system" && settings.browserEnabled && permission !== "granted" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: NotificationsSection_module_css_default.permissionState,
											children: t("permission.paused")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
											on: settings.browserEnabled,
											label: t("browser.title"),
											onChange: (next) => {
												setBrowserEnabled(next);
											}
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("style.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("style.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectMenu, {
										t,
										label: t("style.title"),
										value: settings.alertStyle,
										options: ALERT_STYLES,
										labels: ALERT_STYLE_KEY,
										onSelect: setAlertStyle
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("current.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("current.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectMenu, {
										t,
										label: t("current.title"),
										value: settings.currentNotificationMode,
										options: CURRENT_NOTIFICATION_MODES,
										labels: CURRENT_MODE_KEY,
										onSelect: setCurrentNotificationMode
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("mode.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("mode.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectMenu, {
										t,
										label: t("mode.title"),
										value: settings.notificationMode,
										options: NOTIFICATION_MODES,
										labels: MODE_KEY,
										onSelect: setNotificationMode
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("sound.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("sound.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
										on: settings.soundEnabled,
										label: t("sound.title"),
										onChange: setSoundEnabled
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("cost.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("cost.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
										on: settings.showTurnCost,
										label: t("cost.title"),
										onChange: setShowTurnCost
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("webhook.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("webhook.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: NotificationsSection_module_css_default.urlInput,
										type: "url",
										inputMode: "url",
										"aria-label": t("webhook.url"),
										placeholder: t("webhook.urlPlaceholder"),
										value: settings.webhookUrl,
										onChange: (event) => {
											setWebhookUrl(event.currentTarget.value);
										}
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
										on: settings.webhookEnabled,
										label: t("webhook.title"),
										onChange: setWebhookEnabled
									})]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("quiet.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("quiet.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: NotificationsSection_module_css_default.urlInput,
											style: { width: 96 },
											type: "time",
											"aria-label": t("quiet.start"),
											value: settings.quietHoursStart,
											onChange: (event) => {
												setQuietHoursStart(event.currentTarget.value);
											}
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "–" }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											className: NotificationsSection_module_css_default.urlInput,
											style: { width: 96 },
											type: "time",
											"aria-label": t("quiet.end"),
											value: settings.quietHoursEnd,
											onChange: (event) => {
												setQuietHoursEnd(event.currentTarget.value);
											}
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
											on: settings.quietHoursEnabled,
											label: t("quiet.title"),
											onChange: setQuietHoursEnabled
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("repeat.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("repeat.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										className: NotificationsSection_module_css_default.urlInput,
										style: { width: 96 },
										type: "number",
										min: 0,
										max: 1440,
										"aria-label": t("repeat.minutes"),
										value: settings.repeatReminderMinutes,
										onChange: (event) => {
											const value = Number(event.currentTarget.value);
											setRepeatReminderMinutes(Number.isFinite(value) ? value : 0);
										}
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("repeat.minutes") })]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("inlineApproval.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("inlineApproval.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
										on: settings.inlineApproval,
										label: t("inlineApproval.title"),
										onChange: setInlineApproval
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("muted.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("muted.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
										multiple: true,
										className: NotificationsSection_module_css_default.urlInput,
										style: {
											height: 72,
											width: 260
										},
										"aria-label": t("muted.title"),
										value: settings.mutedSessions,
										onChange: (event) => {
											setMutedSessions([...event.currentTarget.selectedOptions].map((option) => option.value));
										},
										children: muteOptions.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
											value: option.id,
											children: option.title
										}, option.id))
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: NotificationsSection_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: NotificationsSection_module_css_default.rowText,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.rowTitle,
										children: t("volume.title")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: NotificationsSection_module_css_default.desc,
										children: t("volume.desc")
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: NotificationsSection_module_css_default.rowActions,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(VolumeSlider, {
										value: settings.volume,
										label: t("volume.title"),
										onChange: setVolume
									})
								})]
							}),
							KIND_ROWS.map(({ kind, Icon, size, title, desc }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TypeRow, {
								Icon,
								iconSize: size,
								title: t(title),
								desc: t(desc),
								type: settings.types[kind],
								customUrl: customSounds[kind],
								t,
								onTypeChange: (patch) => {
									setType(kind, patch);
								},
								onTest: () => {
									const customUrl = customSounds[kind];
									if (settings.types[kind].sound === "custom" && customUrl !== void 0 && customUrl.length > 0) testSound("custom", customUrl);
									else if (settings.types[kind].sound !== "none") testSound(settings.types[kind].sound);
								},
								onUpload: (file) => {
									uploadCustomSound(kind, file);
								}
							}, kind))
						]
					})
				]
			});
		}
		/** One notification-kind row: icon, copy, preview, picker (Custom included), switch. */
		function TypeRow({ Icon, iconSize, title, desc, type, customUrl, t, onTypeChange, onTest, onUpload }) {
			const fileRef = (0, react.useRef)(null);
			const hasCustom = customUrl !== void 0 && customUrl.length > 0;
			const customSelected = type.sound === "custom";
			const audible = customSelected && hasCustom || type.sound !== "none" && type.sound !== "custom";
			/** Selecting 自定义 with no file yet opens the picker; with a file it just
			*  selects. The uploaded file's handler persists the selection afterwards. */
			const handleSoundSelect = (sound) => {
				if (sound === "custom" && !hasCustom) {
					fileRef.current?.click();
					return;
				}
				onTypeChange({ sound });
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: NotificationsSection_module_css_default.row,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
						className: NotificationsSection_module_css_default.rowIcon,
						size: iconSize,
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: NotificationsSection_module_css_default.rowText,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: NotificationsSection_module_css_default.rowTitle,
							children: title
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: NotificationsSection_module_css_default.desc,
							children: desc
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: NotificationsSection_module_css_default.rowActions,
						children: [
							customSelected && hasCustom && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "outline",
								size: "sm",
								onClick: () => {
									fileRef.current?.click();
								},
								children: t("custom.replace")
							}),
							audible && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "outline",
								size: "sm",
								onClick: onTest,
								children: t("test.play")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SelectMenu, {
								t,
								label: t("sound.title"),
								value: type.sound,
								options: SOUND_OPTIONS,
								labels: SOUND_KEY,
								onSelect: handleSoundSelect
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
								on: type.enabled,
								label: title,
								onChange: (next) => {
									onTypeChange({ enabled: next });
								}
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						ref: fileRef,
						className: NotificationsSection_module_css_default.fileInput,
						type: "file",
						accept: "audio/*",
						"aria-label": t("sound.custom"),
						onChange: (event) => {
							const file = event.currentTarget.files?.[0];
							if (file !== void 0) onUpload(file);
							event.currentTarget.value = "";
						}
					})
				]
			});
		}
		/** Current-session alert-scope label per mode. */
		const CURRENT_MODE_KEY = {
			hidden: "current.mode.hidden",
			unfocused: "current.mode.unfocused",
			always: "current.mode.always"
		};
		/** Notification-scope label per mode. */
		const MODE_KEY = {
			all: "mode.all",
			main: "mode.main",
			"main-wait": "mode.wait"
		};
		/** Alert presentation labels. */
		const ALERT_STYLE_KEY = {
			system: "style.system",
			toast: "style.toast",
			modal: "style.modal",
			banner: "style.banner"
		};
		/** One keyed dropdown selector over the official Menu (both scope pickers). */
		function SelectMenu({ t, label, value, options, labels, onSelect }) {
			const [open, setOpen] = (0, react.useState)(false);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Menu, {
				open,
				onClose: () => {
					setOpen(false);
				},
				items: options.map((option) => ({
					id: option,
					label: t(labels[option])
				})),
				selectedId: value,
				onSelect: (id) => {
					setOpen(false);
					onSelect(id);
				},
				align: "end",
				portal: true,
				anchor: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: NotificationsSection_module_css_default.selector,
					"aria-haspopup": "menu",
					"aria-expanded": open,
					"aria-label": label,
					onClick: () => {
						setOpen((current) => !current);
					},
					children: [t(labels[value]), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { className: NotificationsSection_module_css_default.chevron })]
				})
			});
		}
		// src/client/locales.ts
		/**
		* Notification plugin copy. Chinese is the source of truth; English mirrors
		* it key-for-key (the locale gate refuses an asymmetric pair).
		*/
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			"nav": "对话提醒",
			"section.title": "DSH 对话提醒",
			"section.intro": "会话完成、出错、向你提问或需要权限时提醒；可选系统通知或三种应用内样式。",
			"browser.title": "弹出提醒",
			"browser.desc": "通知总开关；系统通知首次使用需要授权，应用内样式无需授权。",
			"style.title": "提醒样式",
			"style.desc": "系统通知可离开窗口；应用内样式只在 DSH 窗口内显示。",
			"style.system": "系统通知",
			"style.toast": "右上角轻提示",
			"style.modal": "居中弹窗",
			"style.banner": "底部横幅",
			"cost.title": "在通知标题显示本轮费用",
			"cost.desc": "回复完成或出错时，读取 dsh-cost-meter 的本轮估算，把金额接在任务标题后面；未安装费用插件时不显示。",
			"webhook.title": "外部 Webhook 推送",
			"webhook.desc": "发出本地提醒时，由 DSH 宿主向该地址 POST 一条 JSON（title、body、kind、sessionId）；可接到自己的手机推送服务。仍需 DSH 运行。",
			"webhook.url": "Webhook URL",
			"webhook.urlPlaceholder": "https://example.com/webhook（可为空）",
			"webhook.invalid": "请填写以 http:// 或 https:// 开头的完整 URL",
			"repeat.title": "待处理催办",
			"repeat.desc": "审批或提问持续未处理时，每隔一段时间再提醒一次；填写 0 表示关闭。",
			"repeat.minutes": "催办间隔（分钟）",
			"quiet.title": "静音时段",
			"quiet.desc": "本地时间范围内不提醒完成、出错和提问（权限申请仍提醒）；可跨午夜，例如 22:00 到 08:00。",
			"quiet.start": "静音开始时间",
			"quiet.end": "静音结束时间",
			"inlineApproval.title": "通知内直接审批",
			"inlineApproval.desc": "仅对权限申请生效：在应用内弹出可停留的审批卡片，提供「允许一次」「拒绝」；系统通知本身不能附带按钮，仍会照常弹出。默认关闭。",
			"approval.allowOnce": "允许一次",
			"approval.reject": "拒绝",
			"muted.title": "静音指定会话",
			"muted.desc": "选中的会话会跳过所有提醒（包含权限申请）；按住 Ctrl/⌘ 可多选。",
			"current.title": "当前会话提醒时机",
			"current.desc": "正在阅读的会话何时也提醒（非当前会话始终正常提醒）。",
			"current.mode.hidden": "仅后台或最小化",
			"current.mode.unfocused": "切到其他应用时",
			"current.mode.always": "始终提醒",
			"mode.title": "通知范围",
			"mode.desc": "选哪些会话提醒；「主会话 + 等子会话」会等它们全部结束再响。",
			"mode.all": "全部会话",
			"mode.main": "只主会话",
			"mode.wait": "主会话 + 等子会话",
			"sound.title": "提示音",
			"sound.desc": "有通知时播放声音。",
			"volume.title": "音量",
			"volume.desc": "提示音整体音量。",
			"type.completed.title": "会话完成",
			"type.completed.desc": "一轮会话正常结束时提醒。",
			"type.failed.title": "会话失败",
			"type.failed.desc": "一轮会话出错中断时提醒。",
			"type.question.title": "问问题",
			"type.question.desc": "Agent 正在向你提问、等待回答时提醒。",
			"type.permission.title": "权限请求",
			"type.permission.desc": "Agent 请求执行需要授权的操作时提醒。",
			"sound.none": "无",
			"sound.chime": "叮咚",
			"sound.fault": "低鸣",
			"sound.pop": "轻响",
			"sound.alert": "警示",
			"sound.custom": "自定义",
			"sound.success": "完成上扬",
			"sound.ding": "清脆叮咚",
			"sound.soft": "柔和和弦",
			"sound.double": "双声提示",
			"sound.wood": "木质敲击",
			"sound.request": "请求确认",
			"sound.urgent": "紧急三连",
			"sound.bell": "清亮铃声",
			"sound.drop": "水滴提示",
			"sound.sweep": "能量上扬",
			"test.play": "试听",
			"permission.granted": "已授权",
			"permission.denied": "已拒绝",
			"permission.unsupported": "当前环境不支持系统通知，将自动改用应用内轻提示",
			"permission.paused": "系统通知已暂停：缺少授权",
			"permission.request": "授权",
			"test.send": "测试通知",
			"test.notification.title": "通知测试",
			"test.notification.body": "系统通知通道工作正常。",
			"custom.replace": "更换",
			"ui.view": "查看",
			"ui.close": "关闭",
			"ui.ok": "知道了",
			"notify.completed.title": "已回复",
			"notify.completed.body": "{model} 已回复",
			"notify.failed.title": "回复出错",
			"notify.failed.body": "{model} 回复出错",
			"notify.question.title": "等你回答",
			"notify.question.body": "{model} 等你回答",
			"notify.permission.title": "权限申请",
			"notify.permission.body": "{model} 申请权限，待处理",
			"notify.maxTokens.body": "{model} 达到 Token 上限",
			"notify.blocked.body": "{model} 的回复被阻塞",
			"notify.aborted.body": "{model} 的回复已中止",
			"notify.interrupted.body": "{model} 的回复被中断",
			"notify.fallbackModel": "助手"
		};
		/** English dictionary, checked complete against the zh key set. */
		const en = {
			"nav": "Conversation alerts",
			"section.title": "DSH conversation alerts",
			"section.intro": "Get alerts when a turn finishes, fails, asks you something, or needs permission — as a system notification or one of three in-app styles.",
			"browser.title": "Show alerts",
			"browser.desc": "Master alert switch. System notifications ask for permission once; in-app styles need no permission.",
			"style.title": "Alert style",
			"style.desc": "System notifications work outside the window; in-app styles stay inside DSH.",
			"style.system": "System notification",
			"style.toast": "Top-right toast",
			"style.modal": "Centered dialog",
			"style.banner": "Bottom banner",
			"cost.title": "Show this turn’s cost in the notification title",
			"cost.desc": "On completion or failure, read dsh-cost-meter’s estimate for the turn and append it to the task title; hidden when the cost plugin is absent.",
			"webhook.title": "External webhook push",
			"webhook.desc": "When a local alert fires, the DSH host POSTs one JSON alert (title, body, kind, sessionId) to this URL. Point it at your own phone-push service. DSH must still be running.",
			"webhook.url": "Webhook URL",
			"webhook.urlPlaceholder": "https://example.com/webhook (optional)",
			"webhook.invalid": "Enter a complete http:// or https:// URL",
			"repeat.title": "Pending-item follow-up",
			"repeat.desc": "Re-alert while an approval or question is still unanswered; set 0 to turn follow-ups off.",
			"repeat.minutes": "Follow-up interval (minutes)",
			"quiet.title": "Quiet hours",
			"quiet.desc": "Suppress completion, error, and question alerts during this local-time window (permission requests still alert); midnight crossing is supported.",
			"quiet.start": "Quiet hours start",
			"quiet.end": "Quiet hours end",
			"inlineApproval.title": "Approve from the alert",
			"inlineApproval.desc": "Permission requests only: keep an actionable in-window approval card with “Allow once” and “Reject”. The Windows system toast itself cannot carry buttons and still appears. Off by default.",
			"approval.allowOnce": "Allow once",
			"approval.reject": "Reject",
			"muted.title": "Mute sessions",
			"muted.desc": "Selected sessions skip every alert, including permission requests. Hold Ctrl/⌘ to select several.",
			"current.title": "Current session alerts",
			"current.desc": "Choose when the session you are reading alerts; other sessions always alert.",
			"current.mode.hidden": "Hidden or minimized only",
			"current.mode.unfocused": "When switched away",
			"current.mode.always": "Always",
			"mode.title": "Notify for",
			"mode.desc": "Which sessions alert; the subagent option waits until they all finish.",
			"mode.all": "All sessions",
			"mode.main": "Main only",
			"mode.wait": "Main, after subagents",
			"sound.title": "Sound",
			"sound.desc": "Play a sound when a notification fires.",
			"volume.title": "Volume",
			"volume.desc": "Master volume for notification sounds.",
			"type.completed.title": "Session completed",
			"type.completed.desc": "Alert when a turn finishes normally.",
			"type.failed.title": "Session failed",
			"type.failed.desc": "Alert when a turn breaks with an error.",
			"type.question.title": "Question asked",
			"type.question.desc": "Alert when the agent is asking you a question.",
			"type.permission.title": "Permission requested",
			"type.permission.desc": "Alert when the agent requests an authorized operation.",
			"sound.none": "None",
			"sound.chime": "Chime",
			"sound.fault": "Fault",
			"sound.pop": "Pop",
			"sound.alert": "Alert",
			"sound.custom": "Custom",
			"sound.success": "Rising success",
			"sound.ding": "Crisp ding-dong",
			"sound.soft": "Soft chord",
			"sound.double": "Double beep",
			"sound.wood": "Wood knock",
			"sound.request": "Confirm request",
			"sound.urgent": "Urgent triple",
			"sound.bell": "Bright bell",
			"sound.drop": "Water drop",
			"sound.sweep": "Power sweep",
			"test.play": "Preview",
			"permission.granted": "Granted",
			"permission.denied": "Denied",
			"permission.unsupported": "System notifications are not supported here; the top-right toast will be used",
			"permission.paused": "System notifications paused: permission missing",
			"permission.request": "Enable",
			"test.send": "Test notification",
			"test.notification.title": "Notification test",
			"test.notification.body": "The system notification channel works.",
			"custom.replace": "Replace",
			"ui.view": "View",
			"ui.close": "Close",
			"ui.ok": "OK",
			"notify.completed.title": "Replied",
			"notify.completed.body": "{model} replied",
			"notify.failed.title": "Reply failed",
			"notify.failed.body": "{model} failed to reply",
			"notify.question.title": "Answer needed",
			"notify.question.body": "{model} is waiting for your answer",
			"notify.permission.title": "Permission needed",
			"notify.permission.body": "{model} is requesting permission",
			"notify.maxTokens.body": "{model} reached the token limit",
			"notify.blocked.body": "{model}’s reply was blocked",
			"notify.aborted.body": "{model}’s reply was aborted",
			"notify.interrupted.body": "{model}’s reply was interrupted",
			"notify.fallbackModel": "The assistant"
		};
		// src/turn-facts-route.ts
		/** Same-origin route shared by the host handler and the client cost reader. */
		const TURN_FACTS_ROUTE = "/dsh-reply-notify/turn-facts";
		// src/webhook-route.ts
		/** Same-origin route shared by the host delivery proxy and the client. */
		const WEBHOOK_ROUTE = "/dsh-reply-notify/push";
		// src/client/index.ts
		/** Dictionary namespace owned by this plugin. */
		const NS = "notifications";
		/** How long a finished run waits for trailing wire frames before classification. */
		const SETTLE_MS = 250;
		/** Required services: the slot registry, dictionaries, the session list, the
		*  alpha chat view (uiConversation), and the Session status table
		*  (`uiSession:sessionStatus`, the colon-qualified key introduced in dsh 0.4;
		*  its own service since dsh 0.2.3 and the source of the question/approval
		*  edges). */
		const inject = [
			"slots",
			"locale",
			"sessions",
			"uiConversation",
			"uiSession",
			"uiSession:sessionStatus",
			"uiWorkspace"
		];
		/**
		* Client plugin body: bind the browser-local preferences scope, register the
		* Notifications section, and watch the sessions list for notification events.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-session-notification: dictionaries");
			const scope = createLocalSettingsScope();
			const store = createNotificationsStore();
			let bound;
			const currentSettings = () => {
				const snapshot = scope.getSnapshot();
				return snapshot.status === "ready" && snapshot.value !== void 0 ? snapshot.value : DEFAULT_NOTIFICATION_SETTINGS;
			};
			const mainSessionChoices = () => {
				try {
					const list = ctx.sessions.list.getSnapshot();
					return Object.values(list.byId ?? {}).filter((row) => row !== void 0 && row.origin !== "subagent" && typeof row.id === "string").sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0)).slice(0, 80).map((row) => ({
						id: String(row.id),
						title: typeof row.displayTitle === "string" && row.displayTitle.length > 0 ? row.displayTitle : String(row.id)
					}));
				} catch {
					return [];
				}
			};
			ctx.effect(() => scope.subscribe(() => {
				bound?.adopt(scope.getSnapshot());
			}), "dsh-session-notification: scope adoption");
			const player = new SoundPlayer(() => currentSettings().volume);
			ctx.effect(() => () => player.dispose(), "dsh-session-notification: sound player");
			const coordinator = createTabCoordinator();
			ctx.effect(() => () => coordinator.dispose(), "dsh-session-notification: tab coordinator");
			const t = ctx.locale.bind(NS);
			const translate = (key) => t(key);
			const openNotificationSession = (sessionId) => {
				try {
					ctx.uiWorkspace.openSession(sessionId);
				} catch (error) {
					console.warn("[dsh-reply-notify] could not open the notification session", sessionId, error);
				}
			};
			const fetchTurnFacts = async (sessionId) => {
				const controller = new AbortController();
				const timer = setTimeout(() => {
					controller.abort();
				}, 1500);
				try {
					const response = await fetch(`${TURN_FACTS_ROUTE}?sessionId=${encodeURIComponent(String(sessionId))}`, {
						signal: controller.signal,
						credentials: "same-origin",
						cache: "no-store"
					});
					if (!response.ok) return void 0;
					const payload = await response.json();
					if (payload?.ok !== true) return void 0;
					const endKind = typeof payload.end?.kind === "string" ? payload.end.kind : void 0;
					const cost = payload?.cost;
					if (cost != null && typeof cost.amount === "number" && Number.isFinite(cost.amount)) return {
						...endKind === void 0 ? {} : { endKind },
						cost: {
							amount: cost.amount,
							currency: typeof cost.currency === "string" ? cost.currency : "USD",
							...typeof cost.decimals === "number" ? { decimals: cost.decimals } : {},
							...typeof cost.tokens === "number" ? { tokens: cost.tokens } : {}
						}
					};
					return endKind === void 0 ? {} : { endKind };
				} catch {
					return;
				} finally {
					clearTimeout(timer);
				}
			};
			const pushToWebhook = (payload) => {
				const url = currentSettings().webhookUrl.trim();
				if (!/^https?:\/\//i.test(url)) return;
				fetch(WEBHOOK_ROUTE, {
					method: "POST",
					headers: { "content-type": "application/json" },
					credentials: "same-origin",
					body: JSON.stringify({
						url,
						payload
					})
				}).catch(() => {});
			};
			const currentApprovalOf = (sessionId) => {
				try {
					const pending = ctx.uiSession.sessionStatus.getSnapshot().get(sessionId)?.pendingInteraction;
					if (pending?.kind === "approval" && typeof pending.answer === "function") return pending;
				} catch {}
			};
			const inAppLabels = () => ({
				view: translate("ui.view"),
				close: translate("ui.close"),
				ok: translate("ui.ok")
			});
			const modelNames = /* @__PURE__ */ new Map();
			let modelsRemote = null;
			let modelCatalogAt = 0;
			let modelCatalogLoading = false;
			const loadModelCatalog = () => {
				if (modelCatalogLoading || !modelsRemote) return;
				if (modelCatalogAt > 0 && Date.now() - modelCatalogAt < 3e5) return;
				modelCatalogLoading = true;
				Promise.resolve().then(() => modelsRemote.catalog()).then((response) => {
					if (!response || !response.ok || !response.value || !Array.isArray(response.value.groups)) return;
					const next = /* @__PURE__ */ new Map();
					for (const group of response.value.groups) {
						if (!group || !Array.isArray(group.models)) continue;
						for (const model of group.models) {
							if (!model || model.id === void 0) continue;
							next.set(`${String(group.id)}\u0000${String(model.id)}`, String(model.name || model.id));
						}
					}
					modelNames.clear();
					next.forEach((value, key) => {
						modelNames.set(key, value);
					});
					modelCatalogAt = Date.now();
				}).catch(() => {}).finally(() => {
					modelCatalogLoading = false;
				});
			};
			try {
				ctx.inject(["remote", "remote:models"], (scope) => {
					scope.effect(() => {
						modelsRemote = scope.remote.models;
						loadModelCatalog();
						return () => {
							modelsRemote = null;
						};
					}, "dsh-reply-notify: model catalog");
				});
			} catch {}
			const modelLabelFor = (sessionId) => {
				try {
					const list = ctx.sessions.list.getSnapshot();
					const snapshot = list?.projectionsBySession?.[sessionId];
					const row = list?.byId?.[sessionId];
					const selection = snapshot?.values?.modelSelection ?? row?.projectionValues?.modelSelection;
					const selected = selection?.lastUsed ?? selection?.next;
					if (!selected) return "";
					const key = `${String(selected.provider)}\u0000${String(selected.model)}`;
					const known = modelNames.get(key);
					if (known) return known;
					loadModelCatalog();
					return modelNames.get(key) || String(selected.model || "");
				} catch {
					return "";
				}
			};
			/** Play the effective sound: a custom audio when one is supplied, else the built-in. */
			const playEffective = (sound, customUrl) => {
				if (sound === "custom" && customUrl !== void 0) player.playCustom(customUrl);
				else player.play(sound);
			};
			const dispatcher = new NotificationDispatcher({
				settings: currentSettings,
				t: translate,
				playSound: (sound, customUrl) => {
					playEffective(sound, customUrl);
				},
				customSoundOf: (kind) => readCustomSound(kind),
				showBrowser: (title, body, tag, sessionId) => showBrowserNotification(title, body, tag, () => {
					openNotificationSession(sessionId);
				}),
				showAlert: (title, body, kind, sessionId, approval) => {
					const settings = currentSettings();
					const style = settings.alertStyle;
					const tone = kind === "completed" ? "success" : "warning";
					const open = () => {
						openNotificationSession(sessionId);
					};
					if (kind === "permission" && settings.inlineApproval && approval?.answerable === true && approval !== void 0) {
						const approvalActions = {
							allowLabel: translate("approval.allowOnce"),
							rejectLabel: translate("approval.reject"),
							onAllow: () => approval.answer("allowed-once"),
							onReject: () => approval.answer("rejected")
						};
						if (style === "system") showBrowserNotification(title, body, `${NOTIFICATION_TAG_PREFIX}:${kind}`);
						showInAppAlert("modal", title, body, tone, inAppLabels(), open, approvalActions);
						return;
					}
					if (style === "system") {
						if (!showBrowserNotification(title, body, `dsh-reply-notify:${kind}`, () => {
							open();
						}, () => {
							showInAppAlert("toast", title, body, tone, inAppLabels(), open);
						})) showInAppAlert("toast", title, body, tone, inAppLabels(), open);
						return;
					}
					showInAppAlert(style, title, body, tone, inAppLabels(), open);
				},
				sendPush: pushToWebhook,
				isCurrent: (id) => (ctx.sessions.retainInfo(id).getSnapshot().retainedBy.mainView ?? 0) > 0,
				isHidden: () => typeof document === "undefined" ? false : document.visibilityState === "hidden",
				hasFocus: () => typeof document === "undefined" || document.hasFocus()
			});
			/**
			* Read one session's classification inputs from its current binding.
			* The session snapshot carries no chat view: the conversation nodes live in
			* the uiConversation chat target, materialized only while a reference
			* retains the `conversation` facet (see `detailWithin`). Absent it, the only
			* failure evidence left is a host agent-error with no answer behind it. The
			* structural casts keep this
			* plugin independent of the owning packages' type merge order, and a
			* generation that ends mid-read degrades to "no detail".
			* @param id - session to read.
			* @returns the detail snapshot, or undefined when nothing is bound.
			*/
			const readDetail = (id) => {
				const binding = ctx.sessions.binding(id);
				if (binding === void 0) return void 0;
				try {
					const conversation = ctx.uiConversation.binding(binding);
					conversation.activate("chat");
					const chat = conversation.target("chat").getSnapshot();
					return sessionDetailOf(binding.session.getSnapshot(), chat);
				} catch {
					return;
				}
			};
			const engine = new NotificationEngine({
				detailOf: (id) => readDetail(id),
				detailWithin: async (id) => {
					const settings = currentSettings();
					if (!settings.browserEnabled && !settings.soundEnabled) return readDetail(id);
					if (!Object.values(settings.types).some((type) => type.enabled)) return readDetail(id);
					try {
						return await ctx.sessions.using(id, {
							source: "sessionNotification",
							facets: { conversation: true }
						}, async () => readDetail(id));
					} catch (error) {
						console.warn("[dsh-session-notification] could not load the notification session", id, error);
						return readDetail(id);
					}
				},
				titleOf: (id) => ctx.sessions.list.getSnapshot().byId[id]?.displayTitle ?? id,
				hasUnfinishedWork: (id) => {
					const values = ctx.sessions.list.getSnapshot().projectionsBySession[id]?.values;
					const inbox = values?.inbox;
					if ((inbox?.["next-turn"]?.length ?? 0) > 0 || (inbox?.["next-step"]?.length ?? 0) > 0) return true;
					const goal = values?.goal;
					return goal?.goal.phase === "active" && goal.roundsStarted < goal.goal.maxGoalRounds;
				},
				settle: () => new Promise((resolve) => setTimeout(resolve, SETTLE_MS)),
				isSubagent: (id) => ctx.sessions.list.getSnapshot().byId[id]?.origin === "subagent",
				hasRunningDescendants: (id) => {
					const byId = ctx.sessions.list.getSnapshot().byId;
					const seen = /* @__PURE__ */ new Set([id]);
					const queue = [id];
					while (queue.length > 0) {
						const parent = queue.shift();
						for (const summary of Object.values(byId)) {
							if (summary.parentId !== parent || seen.has(summary.id)) continue;
							seen.add(summary.id);
							if (summary.origin !== "subagent") continue;
							if (summary.running) return true;
							queue.push(summary.id);
						}
					}
					return false;
				},
				emit: (event) => {
					const model = modelLabelFor(event.sessionId);
					coordinator.claim(`${event.sessionId}:${event.kind}`).then(async (owned) => {
						if (!owned) return;
						const facts = event.kind === "completed" || event.kind === "failed" ? await fetchTurnFacts(event.sessionId) : void 0;
						const status = event.kind === "failed" ? "failed" : facts?.endKind === void 0 ? void 0 : {
							error: "failed",
							"max-tokens": "maxTokens",
							blocked: "blocked",
							aborted: "aborted",
							interrupted: "interrupted"
						}[facts.endKind];
						const kind = status !== void 0 && status !== "failed" ? "failed" : event.kind;
						const cost = currentSettings().showTurnCost ? facts?.cost : void 0;
						const approval = kind === "permission" ? currentApprovalOf(event.sessionId) : void 0;
						dispatcher.dispatch({
							...event,
							kind,
							...status === void 0 ? {} : { status },
							model,
							...cost === void 0 ? {} : { cost },
							...approval === void 0 ? {} : { approval }
						});
					});
				}
			});
			engine.setNotificationMode(currentSettings().notificationMode);
			ctx.effect(() => scope.subscribe(() => {
				engine.setNotificationMode(currentSettings().notificationMode);
			}), "dsh-session-notification: mode sync");
			ctx.effect(() => {
				const unsubscribe = ctx.sessions.list.subscribe(() => engine.observe(ctx.sessions.list.getSnapshot()));
				engine.seed(ctx.sessions.list.getSnapshot());
				return unsubscribe;
			}, "dsh-session-notification: session watch");
			const pendingFactsOf = (statuses) => {
				const out = /* @__PURE__ */ new Map();
				for (const [id, status] of statuses) {
					const interaction = status.pendingInteraction;
					if (interaction === void 0) continue;
					const kind = interaction.kind === "approval" ? "approval" : interaction.kind === "question" || interaction.kind === "plan-review" ? "question" : void 0;
					if (kind === void 0) continue;
					const questions = interaction.questions;
					const tool = interaction.toolName;
					const detail = questions?.[0]?.question ?? tool ?? "";
					out.set(id, {
						key: interaction.key,
						kind,
						detail
					});
				}
				return out;
			};
			const pendingForReminder = /* @__PURE__ */ new Map();
			const syncPendingForReminder = (pending) => {
				const now = Date.now();
				for (const [id, facts] of pending) {
					const previous = pendingForReminder.get(id);
					if (previous === void 0 || previous.key !== facts.key) pendingForReminder.set(id, {
						key: facts.key,
						lastAt: now
					});
				}
				for (const id of [...pendingForReminder.keys()]) if (!pending.has(id)) pendingForReminder.delete(id);
			};
			ctx.effect(() => {
				syncPendingForReminder(pendingFactsOf(ctx.uiSession.sessionStatus.getSnapshot()));
				const unsubscribe = ctx.uiSession.sessionStatus.subscribe(() => {
					const pending = pendingFactsOf(ctx.uiSession.sessionStatus.getSnapshot());
					engine.observePending(pending);
					syncPendingForReminder(pending);
				});
				const timer = window.setInterval(() => {
					const minutes = currentSettings().repeatReminderMinutes;
					if (!(minutes > 0)) return;
					const pending = pendingFactsOf(ctx.uiSession.sessionStatus.getSnapshot());
					const now = Date.now();
					for (const [id, facts] of pending) {
						const seen = pendingForReminder.get(id);
						if (seen === void 0 || seen.key !== facts.key) continue;
						if (now - seen.lastAt < minutes * 6e4) continue;
						seen.lastAt = now;
						const kind = facts.kind === "approval" ? "permission" : "question";
						const title = ctx.sessions.list.getSnapshot().byId[id]?.displayTitle ?? id;
						const model = modelLabelFor(id);
						const key = `${id}:${kind}:repeat:${Math.floor(now / 6e4)}`;
						coordinator.claim(key).then((owned) => {
							if (!owned) return;
							const approval = kind === "permission" ? currentApprovalOf(id) : void 0;
							dispatcher.dispatch({
								kind,
								sessionId: id,
								title,
								detail: facts.detail,
								...model ? { model } : {},
								...approval === void 0 ? {} : { approval }
							});
						});
					}
				}, 3e4);
				return () => {
					unsubscribe();
					window.clearInterval(timer);
					pendingForReminder.clear();
				};
			}, "dsh-session-notification: pending watch");
			/** Persist one top-level preference through the scope, mirroring optimistically. */
			const persist = (field, value) => {
				if (field === "browserEnabled") bound?.setBrowserEnabled(value);
				else if (field === "alertStyle") bound?.setAlertStyle(value);
				else if (field === "currentNotificationMode") bound?.setCurrentNotificationMode(value);
				else if (field === "notificationMode") bound?.setNotificationMode(value);
				else if (field === "showTurnCost") bound?.setShowTurnCost(value);
				else if (field === "webhookEnabled") bound?.setWebhookEnabled(value);
				else if (field === "webhookUrl") bound?.setWebhookUrl(value);
				else if (field === "repeatReminderMinutes") bound?.setRepeatReminderMinutes(value);
				else if (field === "quietHoursEnabled") bound?.setQuietHoursEnabled(value);
				else if (field === "quietHoursStart") bound?.setQuietHoursStart(value);
				else if (field === "quietHoursEnd") bound?.setQuietHoursEnd(value);
				else if (field === "inlineApproval") bound?.setInlineApproval(value);
				else if (field === "soundEnabled") bound?.setSoundEnabled(value);
				else bound?.setVolume(value);
				scope.set(field, value);
			};
			/** Persist one per-kind preference (the whole `types` section is one field). */
			const persistType = (kind, patch) => {
				const next = {
					...currentSettings().types[kind],
					...patch
				};
				bound?.setType(kind, patch);
				scope.set("types", {
					...currentSettings().types,
					[kind]: next
				});
			};
			const injected = (actions) => {
				bound = actions;
				bound.adopt(scope.getSnapshot());
				bound.setSessions(mainSessionChoices());
				return {
					setBrowserEnabled: async (enabled) => {
						if (enabled && currentSettings().alertStyle === "system") {
							let permission = browserPermission();
							if (permission === "default") {
								permission = await requestBrowserPermission();
								bound?.setPermission(permission);
							}
						}
						persist("browserEnabled", enabled);
					},
					setAlertStyle: (style) => {
						persist("alertStyle", style);
					},
					setCurrentNotificationMode: (mode) => {
						persist("currentNotificationMode", mode);
					},
					setNotificationMode: (mode) => {
						persist("notificationMode", mode);
					},
					setShowTurnCost: (show) => {
						persist("showTurnCost", show);
					},
					setWebhookEnabled: (enabled) => {
						persist("webhookEnabled", enabled);
					},
					setWebhookUrl: (url) => {
						persist("webhookUrl", url.slice(0, 2048));
					},
					setRepeatReminderMinutes: (minutes) => {
						persist("repeatReminderMinutes", Math.min(1440, Math.max(0, Math.round(minutes))));
					},
					setQuietHoursEnabled: (enabled) => {
						persist("quietHoursEnabled", enabled);
					},
					setQuietHoursStart: (value) => {
						persist("quietHoursStart", value);
					},
					setQuietHoursEnd: (value) => {
						persist("quietHoursEnd", value);
					},
					setInlineApproval: (enabled) => {
						persist("inlineApproval", enabled);
					},
					setMutedSessions: (ids) => {
						bound?.setMutedSessions(ids);
						scope.set("mutedSessions", ids);
					},
					setSoundEnabled: (enabled) => {
						persist("soundEnabled", enabled);
					},
					setVolume: (volume) => {
						persist("volume", Math.min(1, Math.max(0, volume)));
					},
					setType: (kind, patch) => {
						persistType(kind, patch);
					},
					testSound: (sound, customUrl) => {
						playEffective(sound, customUrl);
					},
					requestPermission: async () => {
						bound?.setPermission(await requestBrowserPermission());
					},
					testBrowserNotification: () => {
						const title = t("test.notification.title");
						const body = t("test.notification.body");
						const style = currentSettings().alertStyle;
						if (style === "system") {
							if (!showBrowserNotification(title, body, `dsh-reply-notify:test`)) showInAppAlert("toast", title, body, "success", inAppLabels(), () => {});
						} else showInAppAlert(style, title, body, "success", inAppLabels(), () => {});
					},
					uploadCustomSound: async (kind, file) => {
						if (file.size > 1048576) return;
						const dataUrl = await readFileAsDataUrl(file);
						writeCustomSound(kind, dataUrl);
						bound?.setCustomSound(kind, dataUrl);
						persistType(kind, { sound: "custom" });
					}
				};
			};
			ctx.effect(() => {
				const sync = () => {
					bound?.setSessions(mainSessionChoices());
				};
				const unsubscribe = ctx.sessions.list.subscribe(sync);
				sync();
				return unsubscribe;
			}, "dsh-reply-notify: mute candidates");
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "notifications",
				order: 40,
				label: () => t("nav"),
				store,
				locale: NS,
				inject: injected
			}, NotificationsSection));
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map