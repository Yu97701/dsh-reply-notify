/**
 * Notification plugin, browser half: the Notifications settings section and
 * the event-driven notification engine. The engine watches the sessions list
 * for running and pending-interaction edges, classifies finished runs as
 * completed or failed from the session's conversation snapshot, and hands
 * events to a dispatcher that plays the kind's sound and shows a system
 * notification when browser notifications are enabled.
 *
 * The settings section follows the official row pattern (ui-theme): the
 * store declared at register is owned by the slot renderer, which hands its
 * bound actions to the inject factory; the apply world never creates a
 * second instance. The scope is the source of truth for reads (dispatcher,
 * engine) and writes; the bound actions mirror scope snapshots into the
 * renderer's store.
 *
 * Preferences are browser-local (localStorage, `createLocalSettingsScope`):
 * the plugin owns its namespace end to end and needs no host-side settings
 * exposure, so it runs against a pristine harness without touching
 * `packages/host/apiproxy` or any other host package.
 */
import type { BoundActions } from '@deepseek-ai/dsh-client-ui-slots'
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type { SessionId } from '@deepseek-ai/dsh-client-connection/client'
// Type-only: the SlotRegistry service merge (ctx.slots) — dsh 0.1.3 merged it
// through ui-renderer's client face (dsh-client-runtime was dissolved).
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
// Type-only: the settings surface's slot-name augmentation, which types the
// `settings.section` seat this plugin registers (a side effect of importing
// the face is the ctx.settingsScope Context merge, which the plugin no
// longer uses — preferences are browser-local).
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
// Type-only: the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
// Type-only: the sessions service (ctx.sessions) and the chat/pending
// surfaces the engine reads (ctx.uiConversation / ctx.uiSession).
import type {} from '@deepseek-ai/dsh-api-session-controller/client'
import type { SessionSnapshot } from '@deepseek-ai/dsh-api-session-controller/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
// dsh 0.2.3 moved the Session status table out of ui-session into its own
// package/service, so both the type and the service now come from
// dsh-client-ui-session-status. Inject the colon-qualified service key added
// in dsh 0.4; the property access below stays `ctx.uiSession.sessionStatus`.
import type {} from '@deepseek-ai/dsh-client-ui-session-status/client'
import type {
  SessionStatusSnapshot,
} from '@deepseek-ai/dsh-client-ui-session-status/client'
// Type-only: the workspace navigation merge (ctx.uiWorkspace). Injected
// optionally so a composition without it keeps the plugin running.
import type {} from '@deepseek-ai/dsh-client-ui-workspace/client'
import type { AlertStyle, CurrentNotificationMode, NotificationMode, NotificationSettings, NotificationType, SoundId } from '../settings.ts'
import { DEFAULT_NOTIFICATION_SETTINGS } from '../settings.ts'
import { createLocalSettingsScope } from './local-settings.ts'
import { createTabCoordinator } from './tab-coordinator.ts'
import { SoundPlayer } from './sounds.ts'
import {
  browserPermission, requestBrowserPermission, showBrowserNotification, NOTIFICATION_TAG_PREFIX,
} from './browser-notify.ts'
import { MAX_CUSTOM_AUDIO_BYTES, readCustomSound, readFileAsDataUrl, writeCustomSound } from './custom-audio.ts'
import {
  NotificationDispatcher, NotificationEngine, sessionDetailOf,
  type ChatSnapshotLike, type NotificationEvent, type PendingFacts, type SessionDetail,
} from './notification-service.ts'
import { showInAppAlert } from './in-app.ts'
import { createNotificationsStore, type SessionChoice } from './settings-store.ts'
import {
  NotificationsSection, type NotificationsSectionInjected,
} from './NotificationsSection.tsx'
import { en, zh, type NotificationsKey } from './locales.ts'
import { TURN_FACTS_ROUTE } from '../turn-facts-route.ts'
import { WEBHOOK_ROUTE, type WebhookPayload } from '../webhook-route.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** The Notifications settings section's copy. */
    'notifications': NotificationsKey
  }
}

declare module '@deepseek-ai/dsh-api-session-controller/client' {
  interface SessionReferenceSourceMap {
    /** Reference held while one notification classification reads a session. */
    sessionNotification: unknown
  }
}

/** Dictionary namespace owned by this plugin. */
const NS = 'notifications'

/** How long a finished run waits for trailing wire frames before classification. */
const SETTLE_MS = 250

/** Required services: the slot registry, dictionaries, the session list, the
 *  alpha chat view (uiConversation), and the Session status table
 *  (`uiSession:sessionStatus`, the colon-qualified key introduced in dsh 0.4;
 *  its own service since dsh 0.2.3 and the source of the question/approval
 *  edges). */
export const inject = [
  'slots', 'locale', 'sessions', 'uiConversation', 'uiSession', 'uiSession:sessionStatus', 'uiWorkspace',
]

/**
 * Client plugin body: bind the browser-local preferences scope, register the
 * Notifications section, and watch the sessions list for notification events.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-session-notification: dictionaries')

  const scope = createLocalSettingsScope()
  const store = createNotificationsStore()
  let bound: BoundActions<typeof store> | undefined

  const currentSettings = (): NotificationSettings => {
    const snapshot = scope.getSnapshot()
    return snapshot.status === 'ready' && snapshot.value !== undefined
      ? snapshot.value
      : DEFAULT_NOTIFICATION_SETTINGS
  }
  const mainSessionChoices = (): SessionChoice[] => {
    try {
      const list = ctx.sessions.list.getSnapshot() as unknown as {
        byId?: Record<string, { id?: unknown; displayTitle?: unknown; origin?: unknown; updatedAt?: unknown }>
      }
      return Object.values(list.byId ?? {})
        .filter(row => row !== undefined && row.origin !== 'subagent' && typeof row.id === 'string')
        .sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0))
        .slice(0, 80)
        .map(row => ({
          id: String(row.id),
          title: typeof row.displayTitle === 'string' && row.displayTitle.length > 0 ? row.displayTitle : String(row.id),
        }))
    } catch {
      return []
    }
  }

  // Scope → renderer store mirror. The renderer binds its own store instance
  // and hands it to the inject factory; until the section mounts, adopt is a
  // no-op (the inject factory performs the first sync on mount). The engine's
  // main-only filter is synced from the same subscription below, where the
  // engine already exists.
  ctx.effect(() => scope.subscribe(() => { bound?.adopt(scope.getSnapshot()) }), 'dsh-session-notification: scope adoption')

  const player = new SoundPlayer(() => currentSettings().volume)
  // Release the shared AudioContext (and any preview still holding it) when
  // the plugin unloads; a live context keeps a system audio stream open.
  ctx.effect(() => () => player.dispose(), 'dsh-session-notification: sound player')

  // Cross-tab arbiter: one open tab wins each event, so N tabs do not ring N
  // times; a visible tab takes the event ahead of a background one.
  const coordinator = createTabCoordinator()
  ctx.effect(() => () => coordinator.dispose(), 'dsh-session-notification: tab coordinator')
  const t = ctx.locale.bind(NS)
  const translate = (key: string): string => t(key as NotificationsKey)
  const openNotificationSession = (sessionId: SessionId): void => {
    try {
      ctx.uiWorkspace.openSession(sessionId)
    } catch (error) {
      console.warn('[dsh-reply-notify] could not open the notification session', sessionId, error)
    }
  }
  const fetchTurnFacts = async (sessionId: SessionId): Promise<{
    cost?: NotificationEvent['cost']
    endKind?: string
  } | undefined> => {
    const controller = new AbortController()
    const timer = setTimeout(() => { controller.abort() }, 1500)
    try {
      const response = await fetch(
        `${TURN_FACTS_ROUTE}?sessionId=${encodeURIComponent(String(sessionId))}`,
        { signal: controller.signal, credentials: 'same-origin', cache: 'no-store' },
      )
      if (!response.ok) return undefined
      const payload = await response.json() as {
        ok?: unknown
        cost?: { amount?: unknown; currency?: unknown; decimals?: unknown; tokens?: unknown } | null
        end?: { kind?: unknown }
      }
      if (payload?.ok !== true) return undefined
      const endKind = typeof payload.end?.kind === 'string' ? payload.end.kind : undefined
      const cost = payload?.cost
      if (cost != null && typeof cost.amount === 'number' && Number.isFinite(cost.amount)) {
        return {
          ...(endKind === undefined ? {} : { endKind }),
          cost: {
            amount: cost.amount,
            currency: typeof cost.currency === 'string' ? cost.currency : 'USD',
            ...(typeof cost.decimals === 'number' ? { decimals: cost.decimals } : {}),
            ...(typeof cost.tokens === 'number' ? { tokens: cost.tokens } : {}),
          },
        }
      }
      return endKind === undefined ? {} : { endKind }
    } catch {
      return undefined
    } finally {
      clearTimeout(timer)
    }
  }
  const pushToWebhook = (payload: WebhookPayload): void => {
    const url = currentSettings().webhookUrl.trim()
    if (!/^https?:\/\//i.test(url)) return
    void fetch(WEBHOOK_ROUTE, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ url, payload }),
    }).catch(() => { /* the in-app alert already fired; a push failure must not affect it */ })
  }
  const currentApprovalOf = (sessionId: SessionId): NotificationEvent['approval'] | undefined => {
    try {
      const pending = ctx.uiSession.sessionStatus.getSnapshot().get(sessionId)?.pendingInteraction
      if (pending?.kind === 'approval' && typeof (pending as { answer?: unknown }).answer === 'function') {
        return pending as unknown as NotificationEvent['approval']
      }
    } catch { /* an interaction can disappear while an alert is being delivered */ }
    return undefined
  }
  const inAppLabels = (): { view: string; close: string; ok: string } => ({
    view: translate('ui.view'),
    close: translate('ui.close'),
    ok: translate('ui.ok'),
  })

  // Dingyi's engine already knows which session produced an event. Keep this
  // plugin's established copy: the task name is the title, and the body names
  // the actual model plus status. The optional detail line below shows the
  // final text / error / question / permission context.
  const modelNames = new Map<string, string>();
  let modelsRemote: any = null
  let modelCatalogAt = 0
  let modelCatalogLoading = false
  const loadModelCatalog = (): void => {
    if (modelCatalogLoading || !modelsRemote) return
    const now = Date.now()
    if (modelCatalogAt > 0 && now - modelCatalogAt < 5 * 60 * 1000) return
    modelCatalogLoading = true
    Promise.resolve()
      .then(() => modelsRemote.catalog())
      .then((response: any) => {
        if (!response || !response.ok || !response.value || !Array.isArray(response.value.groups)) return
        const next = new Map<string, string>()
        for (const group of response.value.groups) {
          if (!group || !Array.isArray(group.models)) continue
          for (const model of group.models) {
            if (!model || model.id === undefined) continue
            next.set(`${String(group.id)}\u0000${String(model.id)}`, String(model.name || model.id))
          }
        }
        modelNames.clear()
        next.forEach((value, key) => { modelNames.set(key, value) })
        modelCatalogAt = Date.now()
      })
      .catch(() => { /* model names are optional; fall back to model ids */ })
      .finally(() => { modelCatalogLoading = false })
  }
  try {
    (ctx as any).inject(['remote', 'remote:models'], (scope: any) => {
      scope.effect(() => {
        modelsRemote = scope.remote.models
        loadModelCatalog()
        return () => { modelsRemote = null }
      }, 'dsh-reply-notify: model catalog')
    })
  } catch { /* optional service */ }
  const modelLabelFor = (sessionId: SessionId): string => {
    try {
      const list = ctx.sessions.list.getSnapshot() as any
      const snapshot = list?.projectionsBySession?.[sessionId]
      const row = list?.byId?.[sessionId]
      const selection = (snapshot?.values?.modelSelection) ?? (row?.projectionValues?.modelSelection)
      const selected = selection?.lastUsed ?? selection?.next
      if (!selected) return ''
      const key = `${String(selected.provider)}\u0000${String(selected.model)}`
      const known = modelNames.get(key)
      if (known) return known
      loadModelCatalog()
      return modelNames.get(key) || String(selected.model || '')
    } catch {
      return ''
    }
  }
  /** Play the effective sound: a custom audio when one is supplied, else the built-in. */
  const playEffective = (sound: SoundId, customUrl?: string): void => {
    if (sound === 'custom' && customUrl !== undefined) player.playCustom(customUrl)
    else player.play(sound)
  }

  const dispatcher = new NotificationDispatcher({
    settings: currentSettings,
    t: translate,
    playSound: (sound, customUrl) => { playEffective(sound, customUrl) },
    customSoundOf: (kind) => readCustomSound(kind),
    showBrowser: (title, body, tag, sessionId) => showBrowserNotification(title, body, tag, () => {
      openNotificationSession(sessionId)
    }),
    showAlert: (title, body, kind, sessionId, approval) => {
      const settings = currentSettings()
      const style = settings.alertStyle
      const tone = kind === 'completed' ? 'success' : 'warning'
      const open = (): void => { openNotificationSession(sessionId) }
      const actionable = kind === 'permission'
        && settings.inlineApproval
        && approval?.answerable === true
      if (actionable && approval !== undefined) {
        const approvalActions = {
          allowLabel: translate('approval.allowOnce'),
          rejectLabel: translate('approval.reject'),
          onAllow: () => approval.answer('allowed-once'),
          onReject: () => approval.answer('rejected'),
        }
        if (style === 'system') {
          showBrowserNotification(title, body, `${NOTIFICATION_TAG_PREFIX}:${kind}`)
        }
        // Keep the actionable card until the approval settles; the Windows
        // toast uses the page Notification API and cannot host buttons itself.
        showInAppAlert('modal', title, body, tone, inAppLabels(), open, approvalActions)
        return
      }
      if (style === 'system') {
        const shown = showBrowserNotification(
          title,
          body,
          `${NOTIFICATION_TAG_PREFIX}:${kind}`,
          () => { open() },
          () => { showInAppAlert('toast', title, body, tone, inAppLabels(), open) },
        )
        // Permission denied / unsupported API: never leave the user with
        // nothing but sound. Fall back to the top-right in-window toast.
        if (!shown) showInAppAlert('toast', title, body, tone, inAppLabels(), open)
        return
      }
      showInAppAlert(style, title, body, tone, inAppLabels(), open)
    },
    sendPush: pushToWebhook,
    // dsh 0.1.7 dropped the list's `current` selection; the main view owns
    // selection through its reference source, so a session is "the one being
    // read" while the main-view reference retains it.
    isCurrent: (id) => (ctx.sessions.retainInfo(id).getSnapshot().retainedBy.mainView ?? 0) > 0,
    isHidden: () => (typeof document === 'undefined' ? false : document.visibilityState === 'hidden'),
    // `visibilityState` stays visible while another app is in front and this
    // window is still on screen; focus is the signal for that case.
    hasFocus: () => typeof document === 'undefined' || document.hasFocus(),
  })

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
  const readDetail = (id: SessionId): SessionDetail | undefined => {
    const binding = ctx.sessions.binding(id)
    if (binding === undefined) return undefined
    try {
      const conversation = ctx.uiConversation.binding(binding) as unknown as {
        activate(target: string): void
        target(key: string): { getSnapshot(): unknown }
      }
      // Reading a target source does not activate it; without activation the
      // chat nodes this classification needs stay absent for every session
      // the shell has not selected.
      conversation.activate('chat')
      const chat = conversation.target('chat').getSnapshot() as ChatSnapshotLike | undefined
      const session = binding.session.getSnapshot() as unknown as SessionSnapshot
      return sessionDetailOf(session, chat)
    } catch {
      return undefined
    }
  }

  const engine = new NotificationEngine({
    detailOf: (id: SessionId) => readDetail(id),
    // Open a session the UI never opened and read its detail while the
    // `conversation` retain facet is held. dsh 0.2.3 folds a session's event
    // window only while some reference retains that facet and publishes the
    // empty result once the last one is released, so the read has to happen
    // inside the callback instead of after it. Skipped when no alert could
    // use the detail.
    detailWithin: async (id) => {
      const settings = currentSettings()
      if (!settings.browserEnabled && !settings.soundEnabled) return readDetail(id)
      if (!Object.values(settings.types).some(type => type.enabled)) return readDetail(id)
      try {
        return await ctx.sessions.using(
          id,
          { source: 'sessionNotification', facets: { conversation: true } },
          async () => readDetail(id),
        )
      } catch (error) {
        console.warn('[dsh-session-notification] could not load the notification session', id, error)
        return readDetail(id)
      }
    },
    titleOf: (id: SessionId) => ctx.sessions.list.getSnapshot().byId[id]?.displayTitle ?? id,
    // The host will resume this session by itself: a queued follow-up is
    // claimed as the next turn, and a goal round is queued once the driver sees
    // idle. The running bit is false in both gaps, so that idle edge is a
    // pause, not an end. Read from the list snapshot to cover unopened sessions.
    hasUnfinishedWork: (id) => {
      // Structural: the `inbox` and `goal` projection wire values, no host imports.
      const values = ctx.sessions.list.getSnapshot().projectionsBySession[id]?.values as {
        inbox?: { 'next-turn'?: readonly unknown[], 'next-step'?: readonly unknown[] }
        goal?: { goal: { phase: string, maxGoalRounds: number }, roundsStarted: number } | null
      } | undefined
      const inbox = values?.inbox
      if ((inbox?.['next-turn']?.length ?? 0) > 0 || (inbox?.['next-step']?.length ?? 0) > 0) return true
      const goal = values?.goal
      // A goal that reached its round cap is blocked by the driver, not continued.
      return goal?.goal.phase === 'active' && goal.roundsStarted < goal.goal.maxGoalRounds
    },
    settle: () => new Promise(resolve => setTimeout(resolve, SETTLE_MS)),
    // Subagents live in the same sessions list, flagged by their summary
    // origin; the main-only filter silences them.
    isSubagent: (id: SessionId) =>
      ctx.sessions.list.getSnapshot().byId[id]?.origin === 'subagent',
    // Walk the parentId chain so a nested subagent keeps its root's completion
    // held too (a subagent may itself fan out).
    hasRunningDescendants: (id: SessionId) => {
      const byId = ctx.sessions.list.getSnapshot().byId
      const seen = new Set<SessionId>([id])
      const queue: SessionId[] = [id]
      while (queue.length > 0) {
        const parent = queue.shift() as SessionId
        for (const summary of Object.values(byId)) {
          if (summary.parentId !== parent || seen.has(summary.id)) continue
          seen.add(summary.id)
          // Only a subagent fan-out is work the parent waits for. dsh 0.3.0
          // also parents rewind children, and those are sidebar rows the user
          // drives — holding the source's completion behind one would be wrong.
          if (summary.origin !== 'subagent') continue
          if (summary.running) return true
          queue.push(summary.id)
        }
      }
      return false
    },
    emit: (event) => {
      const model = modelLabelFor(event.sessionId)
      // One tab wins the event (a visible tab ahead of a background one); the
      // others stay silent for it. Without BroadcastChannel every tab claims
      // its own event, i.e. the pre-coordination behavior.
      void coordinator.claim(`${event.sessionId}:${event.kind}`).then(async (owned) => {
        if (!owned) return
        const isRunEnd = event.kind === 'completed' || event.kind === 'failed'
        const facts = isRunEnd ? await fetchTurnFacts(event.sessionId) : undefined
        const endKinds: Record<string, NotificationEvent['status']> = {
          error: 'failed',
          'max-tokens': 'maxTokens',
          blocked: 'blocked',
          aborted: 'aborted',
          interrupted: 'interrupted',
        }
        const status = event.kind === 'failed'
          ? 'failed'
          : facts?.endKind === undefined
            ? undefined
            : endKinds[facts.endKind]
        const kind = status !== undefined && status !== 'failed' ? 'failed' : event.kind
        const cost = currentSettings().showTurnCost ? facts?.cost : undefined
        const approval = kind === 'permission' ? currentApprovalOf(event.sessionId) : undefined
        dispatcher.dispatch({
          ...event,
          kind,
          ...(status === undefined ? {} : { status }),
          model,
          ...(cost === undefined ? {} : { cost }),
          ...(approval === undefined ? {} : { approval }),
        })
      })
    },
  })
  // Keep the engine's notification scope in lockstep with the preference.
  engine.setNotificationMode(currentSettings().notificationMode)
  // Re-sync on every scope change (including other tabs).
  ctx.effect(() => scope.subscribe(() => {
    engine.setNotificationMode(currentSettings().notificationMode)
  }), 'dsh-session-notification: mode sync')
  ctx.effect(() => {
    const unsubscribe = ctx.sessions.list.subscribe(() => engine.observe(ctx.sessions.list.getSnapshot()))
    // Establish the baseline so pre-existing state raises nothing.
    engine.seed(ctx.sessions.list.getSnapshot())
    return unsubscribe
  }, 'dsh-session-notification: session watch')

  // The pending-interaction map and the running bit live in the Session status
  // table (running + pendingInteraction + completionUnread per session),
  // provided under the colon-qualified `uiSession:sessionStatus` service key
  // (dsh 0.4); it is read as `ctx.uiSession.sessionStatus` to observe its
  // pendingInteraction values for question/approval edges.
  const pendingFactsOf = (statuses: SessionStatusSnapshot): Map<SessionId, PendingFacts> => {
    const out = new Map<SessionId, PendingFacts>()
    for (const [id, status] of statuses) {
      const interaction = status.pendingInteraction
      if (interaction === undefined) continue
      const kind = interaction.kind === 'approval'
        ? 'approval' as const
        : (interaction.kind === 'question' || interaction.kind === 'plan-review')
          ? 'question' as const
          : undefined
      if (kind === undefined) continue
      const questions = (interaction as unknown as { questions?: readonly { question?: string }[] }).questions
      const tool = (interaction as unknown as { toolName?: string }).toolName
      const detail = questions?.[0]?.question ?? tool ?? ''
      out.set(id, { key: interaction.key, kind, detail })
    }
    return out
  }
  const pendingForReminder = new Map<SessionId, { key: string; lastAt: number }>()
  const syncPendingForReminder = (pending: Map<SessionId, PendingFacts>): void => {
    const now = Date.now()
    for (const [id, facts] of pending) {
      const previous = pendingForReminder.get(id)
      if (previous === undefined || previous.key !== facts.key) {
        pendingForReminder.set(id, { key: facts.key, lastAt: now })
      }
    }
    for (const id of [...pendingForReminder.keys()]) {
      if (!pending.has(id)) pendingForReminder.delete(id)
    }
  }
  ctx.effect(() => {
    // Pending interactions that already existed at load stay silent (upstream
    // behavior), but they do start the follow-up clock.
    syncPendingForReminder(pendingFactsOf(ctx.uiSession.sessionStatus.getSnapshot()))
    const unsubscribe = ctx.uiSession.sessionStatus.subscribe(() => {
      const pending = pendingFactsOf(ctx.uiSession.sessionStatus.getSnapshot())
      engine.observePending(pending)
      syncPendingForReminder(pending)
    })
    const timer = window.setInterval(() => {
      const minutes = currentSettings().repeatReminderMinutes
      if (!(minutes > 0)) return
      const pending = pendingFactsOf(ctx.uiSession.sessionStatus.getSnapshot())
      const now = Date.now()
      for (const [id, facts] of pending) {
        const seen = pendingForReminder.get(id)
        if (seen === undefined || seen.key !== facts.key) continue
        if (now - seen.lastAt < minutes * 60_000) continue
        seen.lastAt = now
        const kind = facts.kind === 'approval' ? 'permission' as const : 'question' as const
        const title = ctx.sessions.list.getSnapshot().byId[id]?.displayTitle ?? id
        const model = modelLabelFor(id)
        // A per-minute key lets one tab win across a multi-window desktop
        // session while allowing the next reminder interval to alert again.
        const key = `${id}:${kind}:repeat:${Math.floor(now / 60_000)}`
        void coordinator.claim(key).then((owned) => {
          if (!owned) return
          const approval = kind === 'permission' ? currentApprovalOf(id) : undefined
          dispatcher.dispatch({
            kind, sessionId: id, title, detail: facts.detail,
            ...(model ? { model } : {}),
            ...(approval === undefined ? {} : { approval }),
          })
        })
      }
    }, 30_000)
    return () => {
      unsubscribe()
      window.clearInterval(timer)
      pendingForReminder.clear()
    }
  }, 'dsh-session-notification: pending watch')

  /** Persist one top-level preference through the scope, mirroring optimistically. */
  const persist = (field: 'alertStyle' | 'browserEnabled' | 'currentNotificationMode' | 'notificationMode' | 'showTurnCost' | 'webhookEnabled' | 'webhookUrl' | 'repeatReminderMinutes' | 'quietHoursEnabled' | 'quietHoursStart' | 'quietHoursEnd' | 'inlineApproval' | 'soundEnabled' | 'volume', value: unknown): void => {
    if (field === 'browserEnabled') bound?.setBrowserEnabled(value as boolean)
    else if (field === 'alertStyle') bound?.setAlertStyle(value as AlertStyle)
    else if (field === 'currentNotificationMode') bound?.setCurrentNotificationMode(value as CurrentNotificationMode)
    else if (field === 'notificationMode') bound?.setNotificationMode(value as NotificationMode)
    else if (field === 'showTurnCost') bound?.setShowTurnCost(value as boolean)
    else if (field === 'webhookEnabled') bound?.setWebhookEnabled(value as boolean)
    else if (field === 'webhookUrl') bound?.setWebhookUrl(value as string)
    else if (field === 'repeatReminderMinutes') bound?.setRepeatReminderMinutes(value as number)
    else if (field === 'quietHoursEnabled') bound?.setQuietHoursEnabled(value as boolean)
    else if (field === 'quietHoursStart') bound?.setQuietHoursStart(value as string)
    else if (field === 'quietHoursEnd') bound?.setQuietHoursEnd(value as string)
    else if (field === 'inlineApproval') bound?.setInlineApproval(value as boolean)
    else if (field === 'soundEnabled') bound?.setSoundEnabled(value as boolean)
    else bound?.setVolume(value as number)
    void scope.set(field, value)
  }

  /** Persist one per-kind preference (the whole `types` section is one field). */
  const persistType = (kind: NotificationType, patch: Partial<{ enabled: boolean; sound: SoundId }>): void => {
    const next = { ...currentSettings().types[kind], ...patch }
    bound?.setType(kind, patch)
    void scope.set('types', { ...currentSettings().types, [kind]: next })
  }

  const injected = (actions: BoundActions<typeof store>): NotificationsSectionInjected => {
    bound = actions
    // First sync on mount: push the accepted scope value into the renderer's store.
    bound.adopt(scope.getSnapshot())
    bound.setSessions(mainSessionChoices())
    return {
      setBrowserEnabled: async (enabled) => {
        if (enabled && currentSettings().alertStyle === 'system') {
          let permission = browserPermission()
          if (permission === 'default') {
            permission = await requestBrowserPermission()
            bound?.setPermission(permission)
          }
        }
        persist('browserEnabled', enabled)
      },
      setAlertStyle: (style) => { persist('alertStyle', style) },
      setCurrentNotificationMode: (mode) => { persist('currentNotificationMode', mode) },
      setNotificationMode: (mode) => { persist('notificationMode', mode) },
      setShowTurnCost: (show) => { persist('showTurnCost', show) },
      setWebhookEnabled: (enabled) => { persist('webhookEnabled', enabled) },
      setWebhookUrl: (url) => { persist('webhookUrl', url.slice(0, 2048)) },
      setRepeatReminderMinutes: (minutes) => { persist('repeatReminderMinutes', Math.min(1440, Math.max(0, Math.round(minutes)))) },
      setQuietHoursEnabled: (enabled) => { persist('quietHoursEnabled', enabled) },
      setQuietHoursStart: (value) => { persist('quietHoursStart', value) },
      setQuietHoursEnd: (value) => { persist('quietHoursEnd', value) },
      setInlineApproval: (enabled) => { persist('inlineApproval', enabled) },
      setMutedSessions: (ids) => {
        bound?.setMutedSessions(ids)
        void scope.set('mutedSessions', ids)
      },
      setSoundEnabled: (enabled) => { persist('soundEnabled', enabled) },
      setVolume: (volume) => { persist('volume', Math.min(1, Math.max(0, volume))) },
      setType: (kind, patch) => { persistType(kind, patch) },
      testSound: (sound, customUrl) => { playEffective(sound, customUrl) },
      requestPermission: async () => {
        bound?.setPermission(await requestBrowserPermission())
      },
      testBrowserNotification: () => {
        const title = t('test.notification.title')
        const body = t('test.notification.body')
        const style = currentSettings().alertStyle
        if (style === 'system') {
          const shown = showBrowserNotification(title, body, `${NOTIFICATION_TAG_PREFIX}:test`)
          if (!shown) showInAppAlert('toast', title, body, 'success', inAppLabels(), () => {})
        } else {
          showInAppAlert(style, title, body, 'success', inAppLabels(), () => {})
        }
      },
      uploadCustomSound: async (kind, file) => {
        if (file.size > MAX_CUSTOM_AUDIO_BYTES) return
        const dataUrl = await readFileAsDataUrl(file)
        writeCustomSound(kind, dataUrl)
        bound?.setCustomSound(kind, dataUrl)
        // Uploading from the 自定义 picker selection persists the selection too.
        persistType(kind, { sound: 'custom' })
      },
    }
  }

  ctx.effect(() => {
    const sync = (): void => { bound?.setSessions(mainSessionChoices()) }
    const unsubscribe = ctx.sessions.list.subscribe(sync)
    sync()
    return unsubscribe
  }, 'dsh-reply-notify: mute candidates')

  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'notifications',
    order: 40,
    label: () => t('nav'),
    store,
    locale: NS,
    inject: injected,
  }, NotificationsSection))
}
