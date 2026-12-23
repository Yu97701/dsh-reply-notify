/**
 * Host facts for the just-completed turn: its recorded usage and estimated
 * cost. Cost arithmetic is deliberately not reimplemented here. When the
 * optional dsh-cost-meter plugin is installed we call its public `costMeter`
 * service (`getTurnCost`) and only format the returned amount for the toast.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Context } from '@deepseek-ai/cordis';
export { TURN_FACTS_ROUTE } from './turn-facts-route.ts';
interface SessionEventLike {
    type?: unknown;
    seq?: unknown;
    data?: Record<string, unknown>;
}
export interface TurnBounds {
    startSeq: number;
    endSeq: number;
    turn?: number;
    /** DSH's terminal reason kind from turn/end (completed, error, max-tokens, blocked, aborted, ...). */
    reasonKind?: string;
}
export interface TurnCostFacts {
    amount: number;
    currency: string;
    decimals: number;
    /** Sum of model token buckets reported by dsh-cost-meter for this turn. */
    tokens: number;
}
export interface TurnFacts {
    ok: true;
    cost: TurnCostFacts | null;
    end?: {
        kind: string;
    };
}
/**
 * Find the newest closed turn in the live session event window.
 * @param events - recorded session events in order.
 * @returns the matching start/end seq range, if the window contains one.
 */
export declare function latestCompletedTurn(events: readonly SessionEventLike[] | undefined): TurnBounds | undefined;
/**
 * Read the optional cost-meter service without making it a hard dependency.
 * @param ctx - host context.
 * @param sessionId - closed turn's session identity.
 * @param bounds - start/end seq of that turn.
 * @returns formatted-source facts, or null when dsh-cost-meter is absent / has no priced entry.
 */
export declare function readTurnCost(ctx: Context, sessionId: string, bounds: TurnBounds): Promise<TurnCostFacts | null>;
/**
 * Build the authenticated same-origin route handler.
 * @param ctx - host context used to read live sessions and the optional costMeter service.
 * @returns HTTP request handler.
 */
export declare function createTurnFactsHandler(ctx: Context): (req: IncomingMessage, res: ServerResponse) => void;
/**
 * Register the turn-facts route once the host web server is ready.
 * @param ctx - host context.
 */
export declare function registerTurnFacts(ctx: Context): void;
