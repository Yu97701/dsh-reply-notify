/** Same-origin route shared by the host delivery proxy and the client. */
export declare const WEBHOOK_ROUTE = "/dsh-reply-notify/push";
/** Alerts posted to a user-supplied webhook. */
export interface WebhookPayload {
    title: string;
    body: string;
    kind: string;
    sessionId?: string;
}
