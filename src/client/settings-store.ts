/**
 * Notifications settings section store: a mirror of the plugin's
 * browser-local preferences scope, plus the write actions the section's
 * inject face exposes. The slot renderer owns the store instance and hands
 * its bound actions to the inject factory (the ui-theme row pattern); the
 * apply world syncs accepted scope snapshots through those actions. Component
 * reads go through `useStore`.
 */
import { defineStore, type EngineStoreHandle } from '@deepseek-ai/dsh-client-store'
// dsh 0.1.7-alpha.1: the client settings contract is ConfigForm.
import type { ConfigFormSnapshot } from '@deepseek-ai/dsh-client-ui-settings/client'
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  type AlertStyle, type CurrentNotificationMode, type NotificationMode, type NotificationSettings, type NotificationType, type NotificationTypeSettings,
} from '../settings.ts'
import { browserPermission, type BrowserPermission } from './browser-notify.ts'
import { readCustomSounds, withCustomSound, type CustomSounds } from './custom-audio.ts'

/** One main-session candidate offered by the mute picker. */
export interface SessionChoice {
  id: string
  title: string
}

/** Store state mirrored from the preferences scope. */
export interface NotificationsState {
  /** Scope readiness (`unavailable` = no accepted snapshot — defaults apply). */
  status: 'loading' | 'ready' | 'unavailable'
  /** Whether the preferences accept writes. */
  writable: boolean
  /** Current durable preferences. */
  settings: NotificationSettings
  /** Browser notification permission (updated after user-gesture requests). */
  permission: BrowserPermission
  /** Per-kind custom sound data URLs (browser-local; override the built-ins). */
  customSounds: CustomSounds
  /** Recent main sessions available to the per-session mute picker. */
  sessions: SessionChoice[]
}

/** Declared action shape giving the exported factory a stable return type. */
type NotificationsActions = {
  adopt: (draft: NotificationsState, snapshot: ConfigFormSnapshot<NotificationSettings>) => void
  setAlertStyle: (draft: NotificationsState, style: AlertStyle) => void
  setBrowserEnabled: (draft: NotificationsState, enabled: boolean) => void
  setCurrentNotificationMode: (draft: NotificationsState, mode: CurrentNotificationMode) => void
  setNotificationMode: (draft: NotificationsState, mode: NotificationMode) => void
  setShowTurnCost: (draft: NotificationsState, show: boolean) => void
  setWebhookEnabled: (draft: NotificationsState, enabled: boolean) => void
  setWebhookUrl: (draft: NotificationsState, url: string) => void
  setRepeatReminderMinutes: (draft: NotificationsState, minutes: number) => void
  setQuietHoursEnabled: (draft: NotificationsState, enabled: boolean) => void
  setQuietHoursStart: (draft: NotificationsState, value: string) => void
  setQuietHoursEnd: (draft: NotificationsState, value: string) => void
  setInlineApproval: (draft: NotificationsState, enabled: boolean) => void
  setMutedSessions: (draft: NotificationsState, ids: string[]) => void
  setSessions: (draft: NotificationsState, sessions: SessionChoice[]) => void
  setSoundEnabled: (draft: NotificationsState, enabled: boolean) => void
  setVolume: (draft: NotificationsState, volume: number) => void
  setType: (draft: NotificationsState, kind: NotificationType, patch: Partial<NotificationTypeSettings>) => void
  setPermission: (draft: NotificationsState, permission: BrowserPermission) => void
  setCustomSound: (draft: NotificationsState, kind: NotificationType, dataUrl: string | null) => void
}

/**
 * Declares the Notifications section state and write surface.
 * @returns the store handle.
 */
export function createNotificationsStore(): EngineStoreHandle<NotificationsState, NotificationsActions> {
  return defineStore({
    init: (): NotificationsState => ({
      status: 'loading',
      writable: false,
      settings: DEFAULT_NOTIFICATION_SETTINGS,
      permission: browserPermission(),
      customSounds: readCustomSounds(),
      sessions: [],
    }),
    actions: {
      adopt: (draft, snapshot) => {
        draft.status = snapshot.status
        draft.writable = snapshot.writable
        // Unavailable or still-loading keeps the last accepted settings
        // (defaults initially), so the section never blanks out.
        if (snapshot.status === 'ready' && snapshot.value !== undefined) {
          draft.settings = snapshot.value
        }
      },
      setAlertStyle: (draft, style) => {
        draft.settings = { ...draft.settings, alertStyle: style }
      },
      setBrowserEnabled: (draft, enabled) => {
        draft.settings = { ...draft.settings, browserEnabled: enabled }
      },
      setCurrentNotificationMode: (draft, mode) => {
        draft.settings = { ...draft.settings, currentNotificationMode: mode }
      },
      setNotificationMode: (draft, mode) => {
        draft.settings = { ...draft.settings, notificationMode: mode }
      },
      setShowTurnCost: (draft, show) => {
        draft.settings = { ...draft.settings, showTurnCost: show }
      },
      setWebhookEnabled: (draft, enabled) => {
        draft.settings = { ...draft.settings, webhookEnabled: enabled }
      },
      setWebhookUrl: (draft, url) => {
        draft.settings = { ...draft.settings, webhookUrl: url }
      },
      setRepeatReminderMinutes: (draft, minutes) => {
        draft.settings = { ...draft.settings, repeatReminderMinutes: minutes }
      },
      setQuietHoursEnabled: (draft, enabled) => {
        draft.settings = { ...draft.settings, quietHoursEnabled: enabled }
      },
      setQuietHoursStart: (draft, value) => {
        draft.settings = { ...draft.settings, quietHoursStart: value }
      },
      setQuietHoursEnd: (draft, value) => {
        draft.settings = { ...draft.settings, quietHoursEnd: value }
      },
      setInlineApproval: (draft, enabled) => {
        draft.settings = { ...draft.settings, inlineApproval: enabled }
      },
      setMutedSessions: (draft, ids) => {
        draft.settings = { ...draft.settings, mutedSessions: ids }
      },
      setSessions: (draft, sessions) => {
        draft.sessions = sessions
      },
      setSoundEnabled: (draft, enabled) => {
        draft.settings = { ...draft.settings, soundEnabled: enabled }
      },
      setVolume: (draft, volume) => {
        draft.settings = { ...draft.settings, volume }
      },
      setType: (draft, kind, patch) => {
        draft.settings = {
          ...draft.settings,
          types: { ...draft.settings.types, [kind]: { ...draft.settings.types[kind], ...patch } },
        }
      },
      setPermission: (draft, permission) => {
        draft.permission = permission
      },
      setCustomSound: (draft, kind, dataUrl) => {
        draft.customSounds = withCustomSound(draft.customSounds, kind, dataUrl)
      },
    },
  })
}
