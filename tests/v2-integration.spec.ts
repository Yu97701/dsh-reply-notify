/**
 * v2 integration checks: legacy reply-notify settings migrate into the
 * unified model without losing the user's selected style or sounds.
 */
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_NOTIFICATION_SETTINGS, legacyReplyNotifySettings, resolveNotificationSettings,
} from '../src/settings.ts'
import { NotificationDispatcher, isQuietHours, type NotificationEvent } from '../src/client/notification-service.ts'
import { zh } from '../src/client/locales.ts'
import type { SessionId } from '@deepseek-ai/dsh-client-connection/client'

describe('reply-notify v1 -> v2 settings migration', () => {
  it('keeps style, sounds, volume and permission switches', () => {
    const migrated = resolveNotificationSettings(legacyReplyNotifySettings({
      style: 'banner',
      sound: 'bell',
      volume: 42,
      approvalNotify: false,
      approvalSoundEnabled: true,
      approvalSound: 'urgent',
    }))
    expect(migrated.alertStyle).toBe('banner')
    expect(migrated.browserEnabled).toBe(true)
    expect(migrated.currentNotificationMode).toBe('always')
    expect(migrated.notificationMode).toBe('main')
    expect(migrated.volume).toBe(0.42)
    expect(migrated.types.completed).toEqual({ enabled: true, sound: 'bell' })
    expect(migrated.types.failed).toEqual({ enabled: true, sound: 'bell' })
    expect(migrated.types.permission).toEqual({ enabled: false, sound: 'urgent' })
    expect(migrated.types.question.enabled).toBe(false)
  })

  it('falls back cleanly for malformed or missing legacy data', () => {
    expect(legacyReplyNotifySettings(null)).toBeUndefined()
    expect(legacyReplyNotifySettings('broken')).toBeUndefined()
    expect(resolveNotificationSettings(undefined).alertStyle).toBe(DEFAULT_NOTIFICATION_SETTINGS.alertStyle)
  })
})

describe('model-aware notification body', () => {
  it('uses the event model when supplied and keeps the detail below it', () => {
    const events: Array<{ title: string; body: string }> = []
    const dispatcher = new NotificationDispatcher({
      settings: () => DEFAULT_NOTIFICATION_SETTINGS,
      t: (key: string) => (zh as Record<string, string>)[key] ?? key,
      playSound: () => {},
      customSoundOf: () => undefined,
      showBrowser: () => true,
      showAlert: (title, body) => { events.push({ title, body }) },
      isCurrent: () => false,
      isHidden: () => false,
    })
    const event: NotificationEvent = {
      kind: 'completed',
      sessionId: 'session-1' as SessionId,
      title: '任务完成提示框',
      detail: '已经补上开关和提示音。',
      model: 'DeepSeek-V4.1-Flash',
      cost: { amount: 0.1219, currency: 'CNY', decimals: 4 },
    }
    dispatcher.dispatch(event)
    expect(events).toEqual([{
      title: '任务完成提示框 · ¥0.1219',
      body: 'DeepSeek-V4.1-Flash 已回复\n已经补上开关和提示音。',
    }])
  })
})

describe('quiet hours', () => {
  it('supports ordinary and cross-midnight windows', () => {
    expect(isQuietHours(new Date(2026, 11, 23, 23, 0), '22:00', '08:00')).toBe(true)
    expect(isQuietHours(new Date(2026, 11, 23, 7, 59), '22:00', '08:00')).toBe(true)
    expect(isQuietHours(new Date(2026, 11, 23, 8, 0), '22:00', '08:00')).toBe(false)
    expect(isQuietHours(new Date(2026, 11, 23, 14, 0), '13:00', '18:00')).toBe(true)
    expect(isQuietHours(new Date(2026, 11, 23, 14, 0), 'bad', '18:00')).toBe(false)
  })

  it('uses the more specific terminal status label while keeping failed settings', () => {
    const shown: string[] = []
    const settings = structuredClone(DEFAULT_NOTIFICATION_SETTINGS)
    const dispatcher = new NotificationDispatcher({
      settings: () => settings,
      t: (key: string) => (zh as Record<string, string>)[key] ?? key,
      playSound: () => {},
      customSoundOf: () => undefined,
      showBrowser: (_title, body) => { shown.push(body); return true },
      isCurrent: () => false,
      isHidden: () => false,
    })
    dispatcher.dispatch({
      kind: 'failed', status: 'maxTokens', title: '任务', detail: '达到上限', model: '模型',
      sessionId: 's' as SessionId,
    })
    expect(shown).toEqual(['模型 达到 Token 上限\n达到上限'])
  })

  it('skips every alert for a muted session', () => {
    const settings = structuredClone(DEFAULT_NOTIFICATION_SETTINGS)
    settings.mutedSessions = ['muted']
    let calls = 0
    const dispatcher = new NotificationDispatcher({
      settings: () => settings,
      t: (key: string) => (zh as Record<string, string>)[key] ?? key,
      playSound: () => { calls += 1 },
      customSoundOf: () => undefined,
      showBrowser: () => { calls += 1; return true },
      isCurrent: () => false,
      isHidden: () => false,
    })
    dispatcher.dispatch({ kind: 'permission', title: '静音任务', detail: '', model: '模型', sessionId: 'muted' as SessionId })
    expect(calls).toBe(0)
  })
})
