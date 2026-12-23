/**
 * Generic outbound webhook. The renderer cannot assume CORS access to an
 * arbitrary user-supplied endpoint, so the Host performs the POST. No token is
 * logged, and only the same-origin authenticated DSH client can reach this route.
 */
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Context } from '@deepseek-ai/cordis'
import { WEBHOOK_ROUTE, type WebhookPayload } from './webhook-route.ts'

const MAX_BODY_BYTES = 64 * 1024
const MAX_RESPONSE_STATUS = 599

interface PushRequest {
  url: string
  payload: WebhookPayload
}

function parsePushRequest(value: unknown): PushRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const raw = value as Record<string, unknown>
  if (typeof raw.url !== 'string') return undefined
  let url: URL
  try {
    url = new URL(raw.url)
  } catch {
    return undefined
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined
  if (raw.payload === undefined || typeof raw.payload !== 'object' || raw.payload === null) return undefined
  const payload = raw.payload as Record<string, unknown>
  if (typeof payload.title !== 'string' || typeof payload.body !== 'string' || typeof payload.kind !== 'string') return undefined
  if (payload.title.length > 500 || payload.body.length > 8000) return undefined
  return {
    url: url.toString(),
    payload: {
      title: payload.title,
      body: payload.body,
      kind: payload.kind,
      ...(typeof payload.sessionId === 'string' ? { sessionId: payload.sessionId.slice(0, 512) } : {}),
    },
  }
}

async function readBody(req: IncomingMessage): Promise<string | undefined> {
  const chunks: Buffer[] = []
  let bytes = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    bytes += buffer.length
    if (bytes > MAX_BODY_BYTES) return undefined
    chunks.push(buffer)
  }
  return Buffer.concat(chunks).toString('utf8')
}

/**
 * Send one webhook; injectable for tests.
 * @param url - absolute http(s) endpoint.
 * @param payload - alert payload, enqueued as JSON.
 * @param fetchImpl - fetch implementation.
 * @returns whether the endpoint answered with a 2xx status.
 */
export async function sendWebhook(
  url: string,
  payload: WebhookPayload,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; status?: number }> {
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        source: 'dsh-reply-notify',
        ...payload,
        at: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(8000),
    })
    return { ok: response.ok, status: response.status }
  } catch {
    return { ok: false }
  }
}

/**
 * Build the authenticated same-origin host handler.
 * @param fetchImpl - fetch implementation, injectable for tests.
 * @returns Node HTTP handler.
 */
export function createWebhookHandler(fetchImpl: typeof fetch = fetch): (req: IncomingMessage, res: ServerResponse) => void {
  return (req, res) => {
    void (async () => {
      res.setHeader('content-type', 'application/json; charset=utf-8')
      res.setHeader('cache-control', 'no-store')
      if (req.method !== 'POST') {
        res.writeHead(405).end(JSON.stringify({ ok: false, error: 'method-not-allowed' }))
        return
      }
      const raw = await readBody(req)
      if (raw === undefined) {
        res.writeHead(413).end(JSON.stringify({ ok: false, error: 'payload-too-large' }))
        return
      }
      let parsed: unknown
      try { parsed = JSON.parse(raw) } catch {
        res.writeHead(400).end(JSON.stringify({ ok: false, error: 'invalid-json' }))
        return
      }
      const request = parsePushRequest(parsed)
      if (request === undefined) {
        res.writeHead(400).end(JSON.stringify({ ok: false, error: 'invalid-push-request' }))
        return
      }
      const result = await sendWebhook(request.url, request.payload, fetchImpl)
      const status = typeof result.status === 'number' && result.status <= MAX_RESPONSE_STATUS ? result.status : undefined
      res.writeHead(result.ok ? 200 : 502).end(JSON.stringify({
        ok: result.ok,
        ...(status === undefined ? {} : { status }),
      }))
    })().catch(() => {
      if (!res.headersSent) res.writeHead(500)
      res.end(JSON.stringify({ ok: false, error: 'push-failed' }))
    })
  }
}

/**
 * Register the push route on the host web server.
 * @param ctx - host context.
 * @param fetchImpl - fetch implementation, injectable for tests.
 */
export function registerWebhook(ctx: Context, fetchImpl: typeof fetch = fetch): void {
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
    const dispose = host.register({ kind: 'exact', path: WEBHOOK_ROUTE, handler: createWebhookHandler(fetchImpl) })
    webCtx.effect(() => dispose, 'dsh-reply-notify: webhook route')
  })
}
