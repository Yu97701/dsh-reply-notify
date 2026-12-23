/**
 * Host facts for the just-completed turn: its recorded usage and estimated
 * cost. Cost arithmetic is deliberately not reimplemented here. When the
 * optional dsh-cost-meter plugin is installed we call its public `costMeter`
 * service (`getTurnCost`) and only format the returned amount for the toast.
 */
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Context } from '@deepseek-ai/cordis'
import { TURN_FACTS_ROUTE } from './turn-facts-route.ts'

export { TURN_FACTS_ROUTE } from './turn-facts-route.ts'

interface SessionEventLike {
  type?: unknown
  seq?: unknown
  data?: Record<string, unknown>
}

interface LiveSessionLike {
  snapshotEvents?: () => readonly SessionEventLike[] | undefined
}

interface SessionsServiceLike {
  get?: (sessionId: string) => LiveSessionLike | undefined
}

interface CostMeterStateLike {
  config?: {
    currency?: unknown
    decimals?: unknown
  }
}

interface CostMeterServiceLike {
  getState?: () => Promise<CostMeterStateLike>
  getTurnCost?: (
    sessionId: string,
    startSeq: number,
    endSeq: number,
    displayCurrency?: string,
  ) => Promise<unknown>
}

export interface TurnBounds {
  startSeq: number
  endSeq: number
  turn?: number
  /** DSH's terminal reason kind from turn/end (completed, error, max-tokens, blocked, aborted, ...). */
  reasonKind?: string
}

export interface TurnCostFacts {
  amount: number
  currency: string
  decimals: number
  /** Sum of model token buckets reported by dsh-cost-meter for this turn. */
  tokens: number
}

export interface TurnFacts {
  ok: true
  cost: TurnCostFacts | null
  end?: {
    kind: string
  }
}

/**
 * Find the newest closed turn in the live session event window.
 * @param events - recorded session events in order.
 * @returns the matching start/end seq range, if the window contains one.
 */
export function latestCompletedTurn(events: readonly SessionEventLike[] | undefined): TurnBounds | undefined {
  if (!Array.isArray(events)) return undefined
  let endIndex = -1
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index]
    if (event?.type === 'turn/end' && Number.isSafeInteger(event.seq)) {
      endIndex = index
      break
    }
  }
  if (endIndex < 0) return undefined
  const end = events[endIndex]
  const turn = typeof end.data?.turn === 'number' ? end.data.turn : undefined
  const reason = end.data?.reason
  const reasonKind = typeof reason === 'object' && reason !== null
    && typeof (reason as { kind?: unknown }).kind === 'string'
    ? (reason as { kind: string }).kind
    : undefined
  for (let index = endIndex - 1; index >= 0; index -= 1) {
    const event = events[index]
    if (event?.type !== 'turn/start' || !Number.isSafeInteger(event.seq)) continue
    const startedTurn = typeof event.data?.turn === 'number' ? event.data.turn : undefined
    if (turn !== undefined && startedTurn !== undefined && startedTurn !== turn) continue
    return {
      startSeq: event.seq as number,
      endSeq: end.seq as number,
      ...(turn === undefined ? {} : { turn }),
      ...(reasonKind === undefined ? {} : { reasonKind }),
    }
  }
  return undefined
}

function toCostFacts(value: unknown, state: CostMeterStateLike | undefined): TurnCostFacts | null {
  if (typeof value !== 'object' || value === null) return null
  const result = value as {
    found?: unknown
    cost?: unknown
    rows?: unknown
  }
  if (result.found !== true || typeof result.cost !== 'number' || !Number.isFinite(result.cost)) return null
  const config = state?.config
  const currency = typeof config?.currency === 'string' && config.currency.length > 0
    ? config.currency
    : 'USD'
  const decimals = typeof config?.decimals === 'number' && Number.isFinite(config.decimals)
    ? Math.min(10, Math.max(0, Math.round(config.decimals)))
    : 4
  let tokens = 0
  if (Array.isArray(result.rows)) {
    for (const row of result.rows) {
      if (typeof row === 'object' && row !== null && typeof (row as { tokens?: unknown }).tokens === 'number') {
        tokens += (row as { tokens: number }).tokens
      }
    }
  }
  return { amount: result.cost, currency, decimals, tokens }
}

/**
 * Read the optional cost-meter service without making it a hard dependency.
 * @param ctx - host context.
 * @param sessionId - closed turn's session identity.
 * @param bounds - start/end seq of that turn.
 * @returns formatted-source facts, or null when dsh-cost-meter is absent / has no priced entry.
 */
export async function readTurnCost(
  ctx: Context,
  sessionId: string,
  bounds: TurnBounds,
): Promise<TurnCostFacts | null> {
  try {
    const meter = (ctx as unknown as { get?: (name: string) => unknown }).get?.('costMeter') as CostMeterServiceLike | undefined
    if (meter?.getTurnCost === undefined) return null
    const state = meter.getState === undefined ? undefined : await meter.getState()
    const currency = state?.config?.currency
    const result = await meter.getTurnCost(
      sessionId,
      bounds.startSeq,
      bounds.endSeq,
      typeof currency === 'string' ? currency : undefined,
    )
    return toCostFacts(result, state)
  } catch {
    return null
  }
}

/**
 * Build the authenticated same-origin route handler.
 * @param ctx - host context used to read live sessions and the optional costMeter service.
 * @returns HTTP request handler.
 */
export function createTurnFactsHandler(ctx: Context): (req: IncomingMessage, res: ServerResponse) => void {
  return (req, res) => {
    void (async () => {
      res.setHeader('content-type', 'application/json; charset=utf-8')
      res.setHeader('cache-control', 'no-store')
      if (req.method !== 'GET') {
        res.writeHead(405).end(JSON.stringify({ ok: false, error: 'method-not-allowed' }))
        return
      }
      const url = new URL(req.url ?? '', 'http://dsh.local')
      const sessionId = url.searchParams.get('sessionId')?.trim() ?? ''
      if (sessionId.length === 0 || sessionId.length > 512) {
        res.writeHead(400).end(JSON.stringify({ ok: false, error: 'invalid-session' }))
        return
      }
      const sessions = (ctx as unknown as { get?: (name: string) => unknown }).get?.('sessions') as SessionsServiceLike | undefined
      const events = sessions?.get?.(sessionId)?.snapshotEvents?.()
      const bounds = latestCompletedTurn(events)
      if (bounds === undefined) {
        res.writeHead(404).end(JSON.stringify({ ok: false, error: 'turn-not-found' }))
        return
      }
      const cost = await readTurnCost(ctx, sessionId, bounds)
      const body: TurnFacts = {
        ok: true,
        cost,
        ...(bounds.reasonKind === undefined ? {} : { end: { kind: bounds.reasonKind } }),
      }
      res.writeHead(200).end(JSON.stringify(body))
    })().catch(() => {
      if (!res.headersSent) res.writeHead(500)
      res.end(JSON.stringify({ ok: false, error: 'turn-facts-failed' }))
    })
  }
}

/**
 * Register the turn-facts route once the host web server is ready.
 * @param ctx - host context.
 */
export function registerTurnFacts(ctx: Context): void {
  ctx.inject(['webServer'], (webCtx) => {
    const host = (webCtx as unknown as {
      webServer?: {
        register: (route: {
          kind: 'exact'
          path: string
          handler: (req: IncomingMessage, res: ServerResponse) => void
        }) => () => void
      }
    }).webServer
    if (host === undefined) return
    const dispose = host.register({ kind: 'exact', path: TURN_FACTS_ROUTE, handler: createTurnFactsHandler(ctx) })
    webCtx.effect(() => dispose, 'dsh-reply-notify: turn facts route')
  })
}
