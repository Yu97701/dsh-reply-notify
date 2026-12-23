/**
 * Durable notification preferences shared by the Host schema and the browser
 * scope. This module is deliberately free of schemastery so the browser half
 * and the test suite can import it without a Host dependency; the schemastery
 * wire schema lives in `schema.ts` (Host half only).
 */
/** Settings namespace owned by the notification plugin. */
export declare const NOTIFICATIONS_NS = "dsh-session-notification";
/** The four notification kinds the plugin can raise. */
export declare const NOTIFICATION_TYPES: readonly ["completed", "failed", "question", "permission"];
/** One selectable notification kind. */
export type NotificationType = typeof NOTIFICATION_TYPES[number];
/** How one alert is presented to the user. */
export declare const ALERT_STYLES: readonly ["system", "toast", "modal", "banner"];
/** One of the four presentation styles. */
export type AlertStyle = typeof ALERT_STYLES[number];
/**
 * When the currently active (viewed) session alerts:
 * - `hidden`: only when the tab is backgrounded or the window minimized (default);
 * - `unfocused`: also alerts when focus switches to another application (even if still on screen);
 * - `always`: always alerts, even while actively viewing the foreground session.
 */
export declare const CURRENT_NOTIFICATION_MODES: readonly ["hidden", "unfocused", "always"];
/** One current-session notification mode. */
export type CurrentNotificationMode = typeof CURRENT_NOTIFICATION_MODES[number];
/**
 * Which sessions alert, and whether a main session waits for its subagents:
 * - `all`: every session alerts, including subagents;
 * - `main`: only the main session alerts, as soon as it goes idle;
 * - `main-wait`: only the main session alerts, held until every subagent it
 *   spawned has finished (the fan-out, not a pause between waves).
 */
export declare const NOTIFICATION_MODES: readonly ["all", "main", "main-wait"];
/** One notification-scope mode. */
export type NotificationMode = typeof NOTIFICATION_MODES[number];
/**
 * The four built-in sound effects. Each notification kind defaults to one of
 * them and can be reassigned to any other (or to `none`).
 */
export declare const SOUND_IDS: readonly ["chime", "fault", "pop", "alert", "success", "ding", "soft", "double", "wood", "request", "urgent", "bell", "drop", "sweep"];
/** A selectable sound effect; `none` mutes the kind, `custom` plays the
 *  kind's uploaded audio (resolved at dispatch time, never persisted). */
export type SoundId = typeof SOUND_IDS[number] | 'none' | 'custom';
/** Per-kind preference: whether the kind notifies and which sound it plays. */
export interface NotificationTypeSettings {
    /** Whether this kind raises notifications at all. */
    enabled: boolean;
    /** Sound played for this kind; `none` plays nothing. */
    sound: SoundId;
}
/** Durable notification preferences. */
export interface NotificationSettings {
    /** System notification, top-right toast, centred dialog, or bottom banner. */
    alertStyle: AlertStyle;
    /** Master switch for browser (OS-level) notifications. */
    browserEnabled: boolean;
    /** When events from the session you are currently reading also alert. */
    currentNotificationMode: CurrentNotificationMode;
    /** Which sessions alert and whether the main session waits for subagents. */
    notificationMode: NotificationMode;
    /** Append this turn's estimated cost beside the notification title when dsh-cost-meter is available. */
    showTurnCost: boolean;
    /** POST each allowed alert to a user-supplied webhook via the host proxy. */
    webhookEnabled: boolean;
    /** Absolute http(s) webhook URL. Kept in this profile's browser-local settings. */
    webhookUrl: string;
    /** Re-alert a still-pending approval/question after this many minutes; 0 disables follow-ups. */
    repeatReminderMinutes: number;
    /** Suppress non-permission alerts during the local-time quiet window. */
    quietHoursEnabled: boolean;
    /** Show actionable Allow once / Reject buttons in the in-window approval alert. */
    inlineApproval: boolean;
    /** Session ids whose alerts are muted regardless of event kind. */
    mutedSessions: string[];
    /** Local time in HH:mm (24h). */
    quietHoursStart: string;
    /** Local time in HH:mm (24h); end before start crosses midnight. */
    quietHoursEnd: string;
    /** Master switch for sound playback. */
    soundEnabled: boolean;
    /** Master playback volume in [0, 1] (0–100%). It scales the signal after
     *  the loudness boost and limiter, so it is the whole output level: 100% is
     *  as loud as the chain plays cleanly. */
    volume: number;
    /** Per-kind preferences. */
    types: Record<NotificationType, NotificationTypeSettings>;
}
/** Default preferences applied when the user document holds no override. */
export declare const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings;
/** Default sound per notification kind for the frozen 2026-12-23 baseline. */
export declare const DEFAULT_SOUND: Record<NotificationType, SoundId>;
/**
 * Narrow one candidate to a sound id.
 * @param value - value crossing the settings or wire boundary.
 * @returns whether the value is a selectable sound id.
 */
export declare function isSoundId(value: unknown): value is SoundId;
/**
 * Narrow one candidate to an alert style.
 * @param value - value crossing the settings or wire boundary.
 * @returns whether the value is a selectable presentation style.
 */
export declare function isAlertStyle(value: unknown): value is AlertStyle;
/**
 * Narrow one candidate to a current-session notification mode.
 * @param value - value crossing the settings or wire boundary.
 * @returns whether the value is a selectable current-session notification mode.
 */
export declare function isCurrentNotificationMode(value: unknown): value is CurrentNotificationMode;
/**
 * Narrow one candidate to a notification mode.
 * @param value - value crossing the settings or wire boundary.
 * @returns whether the value is a selectable notification mode.
 */
export declare function isNotificationMode(value: unknown): value is NotificationMode;
/**
 * Merge an unknown wire section over the defaults, dropping malformed fields
 * so a hand-edited user document degrades to the default rather than to a
 * broken player configuration.
 * @param raw - the raw user-layer section (or undefined when absent).
 * @returns a complete, valid settings object.
 */
export declare function resolveNotificationSettings(raw: unknown): NotificationSettings;
/** v1.x storage key from the original reply-notify plugin. */
export declare const LEGACY_REPLY_NOTIFY_STORAGE_KEY = "dsh.reply-notify.settings";
/**
 * Convert the original reply-notify v1 settings into the unified v2 model.
 * Old preferences are preserved: the selected style, completion sound,
 * approval switches/sound and volume. The previous plugin alerted even while
 * the matching session was focused, so migrated users start with `always`;
 * subagents were already excluded, which maps to `main`.
 * @param raw - parsed v1 settings, or anything else.
 * @returns a v2 candidate to pass through {@link resolveNotificationSettings}.
 */
export declare function legacyReplyNotifySettings(raw: unknown): Record<string, unknown> | undefined;
