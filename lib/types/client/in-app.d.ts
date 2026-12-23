/**
 * Lightweight in-window alert styles retained from the original reply-notify
 * plugin. The event engine is shared with the rest of the integrated plugin;
 * this module only renders the three non-system presentations.
 */
export type InAppStyle = 'toast' | 'modal' | 'banner';
export interface InAppLabels {
    /** Button that opens the DSH session. */
    view: string;
    /** Close button label. */
    close: string;
    /** Acknowledge button label. */
    ok: string;
}
export interface InAppApprovalActions {
    allowLabel: string;
    rejectLabel: string;
    onAllow: () => Promise<void>;
    onReject: () => Promise<void>;
}
/** Remove the current in-window alert and its timer/key listener. */
export declare function dismissInAppAlert(): void;
/**
 * Show one in-window alert, replacing the previous one.
 * @param style - toast, modal or banner presentation.
 * @param title - task title.
 * @param body - status and optional detail.
 * @param tone - success or warning accent.
 * @param labels - localized action labels.
 * @param onOpen - open the related DSH session.
 */
export declare function showInAppAlert(style: InAppStyle, title: string, body: string, tone: 'success' | 'warning', labels: InAppLabels, onOpen: () => void, approval?: InAppApprovalActions): void;
