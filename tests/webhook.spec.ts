/** Generic outbound webhook delivery through the host proxy. */
import { describe, expect, it, vi } from 'vitest'
import { sendWebhook } from '../src/webhook.ts'

describe('sendWebhook', () => {
  it('POSTs JSON and reports a successful status', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, status: 204 } as Response))
    const result = await sendWebhook(
      'https://example.test/hook',
      { title: '任务完成 · ¥0.1219', body: '模型 已回复', kind: 'completed' },
      fetchImpl as unknown as typeof fetch,
    )
    expect(result).toEqual({ ok: true, status: 204 })
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(init.method).toBe('POST')
    expect((init.headers as Record<string, string>)['content-type']).toBe('application/json')
    const body = JSON.parse(String(init.body))
    expect(body).toMatchObject({ source: 'dsh-reply-notify', kind: 'completed', title: '任务完成 · ¥0.1219' })
    expect(typeof body.at).toBe('string')
  })

  it('reports a non-2xx response without throwing', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: false, status: 502 } as Response))
    await expect(sendWebhook('https://example.test/hook', { title: 't', body: 'b', kind: 'completed' }, fetchImpl as unknown as typeof fetch))
      .resolves.toEqual({ ok: false, status: 502 })
  })
})
