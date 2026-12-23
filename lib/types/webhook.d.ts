/**
 * Generic outbound webhook. The renderer cannot assume CORS access to an
 * arbitrary user-supplied endpoint, so the Host performs the POST. No token is
 * logged, and only the same-origin authenticated DSH client can reach this route.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Context } from '@deepseek-ai/cordis';
import { type WebhookPayload } from './webhook-route.ts';
/**
 * Send one webhook; injectable for tests.
 * @param url - absolute http(s) endpoint.
 * @param payload - alert payload, enqueued as JSON.
 * @param fetchImpl - fetch implementation.
 * @returns whether the endpoint answered with a 2xx status.
 */
export declare function sendWebhook(url: string, payload: WebhookPayload, fetchImpl?: typeof fetch): Promise<{
    ok: boolean;
    status?: number;
}>;
/**
 * Build the authenticated same-origin host handler.
 * @param fetchImpl - fetch implementation, injectable for tests.
 * @returns Node HTTP handler.
 */
export declare function createWebhookHandler(fetchImpl?: typeof fetch): (req: IncomingMessage, res: ServerResponse) => void;
/**
 * Register the push route on the host web server.
 * @param ctx - host context.
 * @param fetchImpl - fetch implementation, injectable for tests.
 */
export declare function registerWebhook(ctx: Context, fetchImpl?: typeof fetch): void;
