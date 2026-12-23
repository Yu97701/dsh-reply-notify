/**
 * Host loader entry for the browser notification plugin.
 *
 * dsh 0.1.7-alpha.1 replaced the plugin-registered settings namespace
 * (`ctx.settings.register(ns, schema)`) with schema-derived configuration
 * forms over the profile patch document, and this plugin's preferences are
 * browser-local (localStorage), so the host half registers no settings: the
 * browser half runs on its own against the harness services. The exported
 * `NotificationSettingsSchema` stays available for a future host-config
 * adoption. The host half owns the desktop window-raise route and a small
 * same-origin read route for the just-finished turn's optional cost facts.
 */
import type { Context } from '@deepseek-ai/cordis'
import { registerDesktopRaise } from './desktop-raise.ts'
import { registerTurnFacts } from './turn-facts.ts'
import { registerWebhook } from './webhook.ts'

export { NOTIFICATIONS_NS, CURRENT_NOTIFICATION_MODES } from './settings.ts'
export type { CurrentNotificationMode, NotificationSettings, NotificationTypeSettings, NotificationType, SoundId } from './settings.ts'
export { DEFAULT_NOTIFICATION_SETTINGS, NOTIFICATION_TYPES, SOUND_IDS, resolveNotificationSettings } from './settings.ts'
export { NotificationSettingsSchema } from './schema.ts'
export { latestCompletedTurn, readTurnCost, TURN_FACTS_ROUTE } from './turn-facts.ts'
export { sendWebhook } from './webhook.ts'
export { WEBHOOK_ROUTE, type WebhookPayload } from './webhook-route.ts'

/**
 * Start the host half: desktop window raise and read-only turn cost facts.
 * @param ctx - Host context.
 */
export function apply(ctx: Context): void {
  registerDesktopRaise(ctx)
  registerTurnFacts(ctx)
  registerWebhook(ctx)
}
