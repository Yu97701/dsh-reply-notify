/**
 * v2 integration checks: legacy reply-notify settings migrate into the
 * unified model without losing the user's selected style or sounds.
 */
import { describe, expect, it } from 'vitest'
import {
  DEFAULT_NOTIFICATION_SETTINGS, legacyReplyNotifySettings, resolveNotificationSettings,
} from '../src/settings.ts'
import { NotificationDispatcher, type NotificationEvent } from '../src/client/notification-service.ts'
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
