/**
 * Durable notification preferences shared by the Host schema and the browser
 * scope. This module is deliberately free of schemastery so the browser half
 * and the test suite can import it without a Host dependency; the schemastery
 * wire schema lives in `schema.ts` (Host half only).
 */

/** Settings namespace owned by the notification plugin. */
export const NOTIFICATIONS_NS = 'dsh-session-notification'

/** The four notification kinds the plugin can raise. */
export const NOTIFICATION_TYPES = ['completed', 'failed', 'question', 'permission'] as const

/** One selectable notification kind. */
export type NotificationType = typeof NOTIFICATION_TYPES[number]

/** How one alert is presented to the user. */
export const ALERT_STYLES = ['system', 'toast', 'modal', 'banner'] as const
/** One of the four presentation styles. */
export type AlertStyle = typeof ALERT_STYLES[number]

/**
 * When the currently active (viewed) session alerts:
 * - `hidden`: only when the tab is backgrounded or the window minimized (default);
 * - `unfocused`: also alerts when focus switches to another application (even if still on screen);
 * - `always`: always alerts, even while actively viewing the foreground session.
 */
export const CURRENT_NOTIFICATION_MODES = ['hidden', 'unfocused', 'always'] as const

/** One current-session notification mode. */
export type CurrentNotificationMode = typeof CURRENT_NOTIFICATION_MODES[number]

/**
 * Which sessions alert, and whether a main session waits for its subagents:
 * - `all`: every session alerts, including subagents;
 * - `main`: only the main session alerts, as soon as it goes idle;
 * - `main-wait`: only the main session alerts, held until every subagent it
 *   spawned has finished (the fan-out, not a pause between waves).
 */
export const NOTIFICATION_MODES = ['all', 'main', 'main-wait'] as const

/** One notification-scope mode. */
export type NotificationMode = typeof NOTIFICATION_MODES[number]

/**
 * The four built-in sound effects. Each notification kind defaults to one of
 * them and can be reassigned to any other (or to `none`).
 */
export const SOUND_IDS = [
  'chime', 'fault', 'pop', 'alert',
  'success', 'ding', 'soft', 'double', 'wood', 'request', 'urgent', 'bell', 'drop', 'sweep',
] as const

/** A selectable sound effect; `none` mutes the kind, `custom` plays the
 *  kind's uploaded audio (resolved at dispatch time, never persisted). */
export type SoundId = typeof SOUND_IDS[number] | 'none' | 'custom'

/** Per-kind preference: whether the kind notifies and which sound it plays. */
export interface NotificationTypeSettings {
  /** Whether this kind raises notifications at all. */
  enabled: boolean
  /** Sound played for this kind; `none` plays nothing. */
  sound: SoundId
}

/** Durable notification preferences. */
export interface NotificationSettings {
  /** System notification, top-right toast, centred dialog, or bottom banner. */
  alertStyle: AlertStyle
  /** Master switch for browser (OS-level) notifications. */
  browserEnabled: boolean
  /** When events from the session you are currently reading also alert. */
  currentNotificationMode: CurrentNotificationMode
  /** Which sessions alert and whether the main session waits for subagents. */
  notificationMode: NotificationMode
  /** Append this turn's estimated cost beside the notification title when dsh-cost-meter is available. */
  showTurnCost: boolean
  /** POST each allowed alert to a user-supplied webhook via the host proxy. */
  webhookEnabled: boolean
  /** Absolute http(s) webhook URL. Kept in this profile's browser-local settings. */
  webhookUrl: string
  /** Re-alert a still-pending approval/question after this many minutes; 0 disables follow-ups. */
  repeatReminderMinutes: number
  /** Suppress non-permission alerts during the local-time quiet window. */
  quietHoursEnabled: boolean
  /** Show actionable Allow once / Reject buttons in the in-window approval alert. */
  inlineApproval: boolean
  /** Session ids whose alerts are muted regardless of event kind. */
  mutedSessions: string[]
  /** Local time in HH:mm (24h). */
  quietHoursStart: string
  /** Local time in HH:mm (24h); end before start crosses midnight. */
  quietHoursEnd: string
  /** Master switch for sound playback. */
  soundEnabled: boolean
  /** Master playback volume in [0, 1] (0–100%). It scales the signal after
   *  the loudness boost and limiter, so it is the whole output level: 100% is
   *  as loud as the chain plays cleanly. */
  volume: number
  /** Per-kind preferences. */
  types: Record<NotificationType, NotificationTypeSettings>
}

/** Default preferences applied when the user document holds no override. */
export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = Object.freeze({
  alertStyle: 'system',
  // The original plugin behaved as if alerts were enabled by default. Keep
  // that behavior: if system permission is missing the alert falls back to
  // the in-window toast instead of disappearing silently.
  browserEnabled: true,
  // Defaults baseline (2026-12-23): match the maintainer's local preferences.
  // Future releases may change these defaults; they are no longer mirroring a
  // live local configuration.
  currentNotificationMode: 'always',
  // Main session only, after its subagents: a fan-out of parallel subagents
  // would otherwise alert once per subagent, and a pause between waves is not
  // a finished run.
  notificationMode: 'main-wait',
  showTurnCost: true,
  webhookEnabled: false,
  webhookUrl: '',
  repeatReminderMinutes: 10,
  quietHoursEnabled: false,
  inlineApproval: false,
  mutedSessions: [],
  quietHoursStart: '22:00',
  quietHoursEnd: '08:00',
  soundEnabled: true,
  // Preserve reply-notify v1's 70% default. Existing v1 values migrate by
  // dividing the old 0-100 value by 100; the sound engine is calibrated to
  // the same output level for the same slider setting.
  volume: 0.7,
  types: Object.freeze({
    completed: Object.freeze({ enabled: true, sound: 'success' }),
    failed: Object.freeze({ enabled: true, sound: 'success' }),
    question: Object.freeze({ enabled: true, sound: 'success' }),
    permission: Object.freeze({ enabled: true, sound: 'success' }),
  }),
})

/** Default sound per notification kind for the frozen 2026-12-23 baseline. */
export const DEFAULT_SOUND: Record<NotificationType, SoundId> = Object.freeze({
  completed: 'success',
  failed: 'success',
  question: 'success',
  permission: 'success',
})

/**
 * Narrow one candidate to a sound id.
 * @param value - value crossing the settings or wire boundary.
 * @returns whether the value is a selectable sound id.
 */
export function isSoundId(value: unknown): value is SoundId {
  return value === 'none' || value === 'custom' || SOUND_IDS.some(sound => sound === value)
}

/**
 * Narrow one candidate to an alert style.
 * @param value - value crossing the settings or wire boundary.
 * @returns whether the value is a selectable presentation style.
 */
export function isAlertStyle(value: unknown): value is AlertStyle {
  return ALERT_STYLES.some(style => style === value)
}

/**
 * Narrow one candidate to a current-session notification mode.
 * @param value - value crossing the settings or wire boundary.
 * @returns whether the value is a selectable current-session notification mode.
 */
export function isCurrentNotificationMode(value: unknown): value is CurrentNotificationMode {
  return CURRENT_NOTIFICATION_MODES.some(mode => mode === value)
}

/**
 * Narrow one candidate to a notification mode.
 * @param value - value crossing the settings or wire boundary.
 * @returns whether the value is a selectable notification mode.
 */
export function isNotificationMode(value: unknown): value is NotificationMode {
  return NOTIFICATION_MODES.some(mode => mode === value)
}

/**
 * Merge an unknown wire section over the defaults, dropping malformed fields
 * so a hand-edited user document degrades to the default rather than to a
 * broken player configuration.
 * @param raw - the raw user-layer section (or undefined when absent).
 * @returns a complete, valid settings object.
 */
export function resolveNotificationSettings(raw: unknown): NotificationSettings {
  const source = typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? raw as Record<string, unknown> : {}
  const typeConfig = (kind: NotificationType): NotificationTypeSettings => {
    const entry = source.types
    const own = typeof entry === 'object' && entry !== null && !Array.isArray(entry)
      ? (entry as Record<string, unknown>)[kind] : undefined
    const config = typeof own === 'object' && own !== null && !Array.isArray(own)
      ? own as Record<string, unknown> : {}
    return {
      enabled: typeof config.enabled === 'boolean' ? config.enabled : true,
      sound: isSoundId(config.sound) ? config.sound : DEFAULT_SOUND[kind],
    }
  }
  const volume = typeof source.volume === 'number' && Number.isFinite(source.volume)
    ? Math.min(1, Math.max(0, source.volume)) : DEFAULT_NOTIFICATION_SETTINGS.volume
  const repeatRaw = typeof source.repeatReminderMinutes === 'number' && Number.isFinite(source.repeatReminderMinutes)
    ? source.repeatReminderMinutes : DEFAULT_NOTIFICATION_SETTINGS.repeatReminderMinutes
  const repeatReminderMinutes = Math.min(1440, Math.max(0, Math.round(repeatRaw)))
  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/
  const quietStart = typeof source.quietHoursStart === 'string' && timePattern.test(source.quietHoursStart)
    ? source.quietHoursStart : DEFAULT_NOTIFICATION_SETTINGS.quietHoursStart
  const quietEnd = typeof source.quietHoursEnd === 'string' && timePattern.test(source.quietHoursEnd)
    ? source.quietHoursEnd : DEFAULT_NOTIFICATION_SETTINGS.quietHoursEnd
  // The current-session mode supersedes the legacy boolean notifyCurrent.
  const currentMode = (): CurrentNotificationMode => isCurrentNotificationMode(source.currentNotificationMode)
    ? source.currentNotificationMode
    : source.notifyCurrent === true ? 'always'
      : source.notifyCurrent === false ? 'hidden'
        : DEFAULT_NOTIFICATION_SETTINGS.currentNotificationMode
  // The mode supersedes the two legacy booleans; stored documents written
  // before the merge still resolve onto the matching mode.
  const mode = (): NotificationMode => {
    if (isNotificationMode(source.notificationMode)) return source.notificationMode
    if (source.mainOnly === false) return 'all'
    if (source.waitForSubagents === false) return 'main'
    return DEFAULT_NOTIFICATION_SETTINGS.notificationMode
  }
  return {
    alertStyle: isAlertStyle(source.alertStyle) ? source.alertStyle : DEFAULT_NOTIFICATION_SETTINGS.alertStyle,
    browserEnabled: typeof source.browserEnabled === 'boolean'
      ? source.browserEnabled : DEFAULT_NOTIFICATION_SETTINGS.browserEnabled,
    currentNotificationMode: currentMode(),
    notificationMode: mode(),
    showTurnCost: typeof source.showTurnCost === 'boolean'
      ? source.showTurnCost : DEFAULT_NOTIFICATION_SETTINGS.showTurnCost,
    webhookEnabled: typeof source.webhookEnabled === 'boolean'
      ? source.webhookEnabled : DEFAULT_NOTIFICATION_SETTINGS.webhookEnabled,
    webhookUrl: typeof source.webhookUrl === 'string'
      ? source.webhookUrl.slice(0, 2048) : DEFAULT_NOTIFICATION_SETTINGS.webhookUrl,
    repeatReminderMinutes,
    quietHoursEnabled: typeof source.quietHoursEnabled === 'boolean'
      ? source.quietHoursEnabled : DEFAULT_NOTIFICATION_SETTINGS.quietHoursEnabled,
    inlineApproval: typeof source.inlineApproval === 'boolean'
      ? source.inlineApproval : DEFAULT_NOTIFICATION_SETTINGS.inlineApproval,
    mutedSessions: Array.isArray(source.mutedSessions)
      ? [...new Set(source.mutedSessions.filter((id): id is string => typeof id === 'string' && id.length > 0).slice(0, 500))]
      : DEFAULT_NOTIFICATION_SETTINGS.mutedSessions,
    quietHoursStart: quietStart,
    quietHoursEnd: quietEnd,
    soundEnabled: typeof source.soundEnabled === 'boolean'
      ? source.soundEnabled : DEFAULT_NOTIFICATION_SETTINGS.soundEnabled,
    volume,
    types: {
      completed: typeConfig('completed'),
      failed: typeConfig('failed'),
      question: typeConfig('question'),
      permission: typeConfig('permission'),
    },
  }
}

/** v1.x storage key from the original reply-notify plugin. */
export const LEGACY_REPLY_NOTIFY_STORAGE_KEY = 'dsh.reply-notify.settings'

/**
 * Convert the original reply-notify v1 settings into the unified v2 model.
 * Old preferences are preserved: the selected style, completion sound,
 * approval switches/sound and volume. The previous plugin alerted even while
 * the matching session was focused, so migrated users start with `always`;
 * subagents were already excluded, which maps to `main`.
 * @param raw - parsed v1 settings, or anything else.
 * @returns a v2 candidate to pass through {@link resolveNotificationSettings}.
 */
export function legacyReplyNotifySettings(raw: unknown): Record<string, unknown> | undefined {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return undefined
  const old = raw as Record<string, unknown>
  const legacyStyle = isAlertStyle(old.style) ? old.style : 'system'
  const legacySound = typeof old.sound === 'string' && isSoundId(old.sound) ? old.sound : 'success'
  const legacyApprovalSound = typeof old.approvalSound === 'string' && isSoundId(old.approvalSound)
    ? old.approvalSound
    : 'request'
  const volume = typeof old.volume === 'number' && Number.isFinite(old.volume)
    ? Math.min(1, Math.max(0, old.volume / 100))
    : DEFAULT_NOTIFICATION_SETTINGS.volume
  const approvalSoundEnabled = old.approvalSoundEnabled !== false
  const completionAudible = legacySound !== 'none'
  return {
    alertStyle: legacyStyle,
    // v1 always produced an alert using the selected style (the UI was only
    // available when notifications worked), so keep alerts enabled on migrate.
    browserEnabled: true,
    currentNotificationMode: 'always',
    notificationMode: 'main',
    soundEnabled: completionAudible || (approvalSoundEnabled && legacyApprovalSound !== 'none'),
    volume,
    types: {
      completed: { enabled: true, sound: legacySound },
      failed: { enabled: true, sound: legacySound },
      question: { enabled: false, sound: 'pop' },
      permission: {
        enabled: old.approvalNotify !== false,
        sound: approvalSoundEnabled ? legacyApprovalSound : 'none',
      },
    },
  }
}
