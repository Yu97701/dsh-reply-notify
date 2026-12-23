/** Turn facts reuse dsh-cost-meter's estimate; no pricing arithmetic lives here. */
import { describe, expect, it, vi } from 'vitest'
import { latestCompletedTurn, readTurnCost } from '../src/turn-facts.ts'
import { formatNotificationCost } from '../src/client/notification-service.ts'

describe('latestCompletedTurn', () => {
  it('reads the newest closed turn and its matching start sequence', () => {
    const events = [
      { type: 'turn/start', seq: 10, data: { turn: 1 } },
      { type: 'turn/end', seq: 20, data: { turn: 1 } },
      { type: 'turn/start', seq: 30, data: { turn: 2 } },
      { type: 'assistant/message', seq: 35, data: {} },
      { type: 'turn/end', seq: 40, data: { turn: 2, reason: { kind: 'completed' } } },
    ]
    expect(latestCompletedTurn(events)).toEqual({ startSeq: 30, endSeq: 40, turn: 2, reasonKind: 'completed' })
  })

  it('returns undefined for an open turn or an empty event window', () => {
    expect(latestCompletedTurn(undefined)).toBeUndefined()
    expect(latestCompletedTurn([{ type: 'turn/start', seq: 1, data: { turn: 1 } }])).toBeUndefined()
  })
})

describe('readTurnCost', () => {
  it('calls the installed dsh-cost-meter service with the turn bounds and currency', async () => {
    const getTurnCost = vi.fn(async () => ({
      found: true,
      cost: 0.1219,
      rows: [{ tokens: 1200 }, { tokens: 345 }],
    }))
    const getState = vi.fn(async () => ({ config: { currency: 'CNY', decimals: 4 } }))
    const ctx = { get: (name: string) => name === 'costMeter' ? { getState, getTurnCost } : undefined }
    const facts = await readTurnCost(ctx as never, 'session-1', { startSeq: 30, endSeq: 40 })
    expect(getTurnCost).toHaveBeenCalledWith('session-1', 30, 40, 'CNY')
    expect(facts).toEqual({ amount: 0.1219, currency: 'CNY', decimals: 4, tokens: 1545 })
  })

  it('returns null when the optional plugin is absent or the query fails', async () => {
    expect(await readTurnCost({ get: () => undefined } as never, 's', { startSeq: 1, endSeq: 2 })).toBeNull()
    const failing = { get: () => ({ getTurnCost: async () => { throw new Error('offline') } }) }
    expect(await readTurnCost(failing as never, 's', { startSeq: 1, endSeq: 2 })).toBeNull()
  })
})

describe('formatNotificationCost', () => {
  it('renders the configured currency and precision', () => {
    expect(formatNotificationCost({ amount: 0.1219, currency: 'CNY', decimals: 4 })).toBe('¥0.1219')
    expect(formatNotificationCost({ amount: 0.123, currency: 'USD', decimals: 2 })).toBe('$0.12')
    expect(formatNotificationCost(undefined)).toBe('')
  })
})
