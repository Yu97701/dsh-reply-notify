/**
 * Lightweight in-window alert styles retained from the original reply-notify
 * plugin. The event engine is shared with the rest of the integrated plugin;
 * this module only renders the three non-system presentations.
 */

export type InAppStyle = 'toast' | 'modal' | 'banner'

export interface InAppLabels {
  /** Button that opens the DSH session. */
  view: string
  /** Close button label. */
  close: string
  /** Acknowledge button label. */
  ok: string
}

export interface InAppApprovalActions {
  allowLabel: string
  rejectLabel: string
  onAllow: () => Promise<void>
  onReject: () => Promise<void>
}

let root: HTMLDivElement | undefined
let dismissTimer: ReturnType<typeof setTimeout> | undefined
let keyListener: ((event: KeyboardEvent) => void) | undefined

const STYLE_ID = 'dsh-reply-notify-in-app-style'

const CSS = `
.dsh-rn2-toast,.dsh-rn2-banner{position:fixed;display:flex;align-items:flex-start;gap:11px;padding:13px;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l1);border-radius:14px;color:var(--dsw-alias-label-primary);z-index:2147483000;box-sizing:border-box}
.dsh-rn2-toast{top:54px;right:16px;width:min(340px,calc(100vw - 32px));animation:dsh-rn2-slide .28s cubic-bezier(.2,.8,.2,1)}
.dsh-rn2-banner{left:50%;bottom:18px;transform:translateX(-50%);width:min(480px,calc(100vw - 32px));align-items:center;padding:10px 12px 10px 13px;animation:dsh-rn2-banner-in .3s cubic-bezier(.2,.8,.2,1)}
.dsh-rn2-icon{flex:none;width:28px;height:28px;border-radius:50%;border:1.5px solid var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;box-sizing:border-box}
.dsh-rn2-icon.warn{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}
.dsh-rn2-banner .dsh-rn2-icon{width:24px;height:24px;font-size:12px}
.dsh-rn2-body{flex:1;min-width:0}
.dsh-rn2-title{font-size:13.5px;font-weight:700;margin:0 0 3px;overflow-wrap:anywhere}
.dsh-rn2-desc{font-size:12px;color:var(--dsw-alias-label-secondary);margin:0;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;max-height:170px;overflow:auto}
.dsh-rn2-actions{display:flex;gap:7px;margin-top:9px}
.dsh-rn2-banner .dsh-rn2-actions{margin-top:0;flex:none}
.dsh-rn2-btn{font:inherit;font-size:12px;padding:5px 11px;border-radius:8px;cursor:pointer;background:transparent;color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2)}
.dsh-rn2-btn:hover{border-color:var(--dsw-alias-brand-primary)}
.dsh-rn2-btn:focus-visible,.dsh-rn2-close:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dsh-rn2-close{border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:14px;line-height:1;padding:2px 4px;border-radius:6px;flex:none}
.dsh-rn2-close:hover{color:var(--dsw-alias-label-primary)}
.dsh-rn2-backdrop{position:fixed;inset:0;z-index:2147483000;background:color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent);display:flex;align-items:center;justify-content:center;animation:dsh-rn2-fade .2s}
.dsh-rn2-modal{width:min(400px,calc(100vw - 32px));padding:24px 22px 18px;text-align:center;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:18px;color:var(--dsw-alias-label-primary);animation:dsh-rn2-pop .26s cubic-bezier(.2,.8,.2,1);box-sizing:border-box}
.dsh-rn2-modal .dsh-rn2-icon{width:44px;height:44px;font-size:21px;margin:0 auto 12px}
.dsh-rn2-modal .dsh-rn2-title{font-size:16px;margin-bottom:6px}
.dsh-rn2-modal .dsh-rn2-desc{text-align:left}
.dsh-rn2-modal-actions{display:flex;gap:10px;justify-content:center;margin-top:18px}
@keyframes dsh-rn2-slide{from{opacity:0;transform:translateX(22px)}to{opacity:1;transform:translateX(0)}}
@keyframes dsh-rn2-banner-in{from{opacity:0;transform:translate(-50%,14px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes dsh-rn2-pop{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
@keyframes dsh-rn2-fade{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.dsh-rn2-toast,.dsh-rn2-banner,.dsh-rn2-backdrop,.dsh-rn2-modal{animation:none}}
`

function ensureRoot(): HTMLDivElement {
  if (document.getElementById(STYLE_ID) === null) {
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = CSS
    document.head.appendChild(style)
  }
  if (root !== undefined && root.isConnected) return root
  root = document.createElement('div')
  root.id = 'dsh-reply-notify-in-app'
  document.body.appendChild(root)
  return root
}

/** Remove the current in-window alert and its timer/key listener. */
export function dismissInAppAlert(): void {
  if (dismissTimer !== undefined) {
    clearTimeout(dismissTimer)
    dismissTimer = undefined
  }
  if (keyListener !== undefined) {
    document.removeEventListener('keydown', keyListener)
    keyListener = undefined
  }
  root?.replaceChildren()
}

/**
 * Show one in-window alert, replacing the previous one.
 * @param style - toast, modal or banner presentation.
 * @param title - task title.
 * @param body - status and optional detail.
 * @param tone - success or warning accent.
 * @param labels - localized action labels.
 * @param onOpen - open the related DSH session.
 */
export function showInAppAlert(
  style: InAppStyle,
  title: string,
  body: string,
  tone: 'success' | 'warning',
  labels: InAppLabels,
  onOpen: () => void,
  approval?: InAppApprovalActions,
): void {
  const host = ensureRoot()
  dismissInAppAlert()
  const isModal = style === 'modal'
  const container = isModal ? document.createElement('div') : document.createElement('div')
  if (isModal) container.className = 'dsh-rn2-backdrop'
  const card = document.createElement('div')
  card.className = isModal ? 'dsh-rn2-modal' : `dsh-rn2-${style}`
  if (!isModal) {
    card.setAttribute('role', 'status')
    card.setAttribute('aria-live', 'polite')
  } else {
    card.setAttribute('role', 'dialog')
    card.setAttribute('aria-modal', 'true')
    card.setAttribute('aria-label', title)
  }
  const icon = document.createElement('div')
  icon.className = `dsh-rn2-icon${tone === 'warning' ? ' warn' : ''}`
  icon.setAttribute('aria-hidden', 'true')
  icon.textContent = tone === 'warning' ? '!' : '✓'
  const text = document.createElement('div')
  text.className = 'dsh-rn2-body'
  const heading = document.createElement('div')
  heading.className = 'dsh-rn2-title'
  heading.textContent = title
  const desc = document.createElement('p')
  desc.className = 'dsh-rn2-desc'
  desc.textContent = body
  text.append(heading, desc)
  const actions = document.createElement('div')
  actions.className = isModal ? 'dsh-rn2-modal-actions' : 'dsh-rn2-actions'
  const view = document.createElement('button')
  view.type = 'button'
  view.className = 'dsh-rn2-btn'
  view.textContent = labels.view
  view.addEventListener('click', () => { dismissInAppAlert(); onOpen() })
  const ok = document.createElement('button')
  ok.type = 'button'
  ok.className = 'dsh-rn2-btn'
  ok.textContent = labels.ok
  ok.addEventListener('click', dismissInAppAlert)
  actions.append(view, ok)
  if (approval !== undefined) {
    let busy = false
    const reject = document.createElement('button')
    reject.type = 'button'
    reject.className = 'dsh-rn2-btn'
    reject.textContent = approval.rejectLabel
    const allow = document.createElement('button')
    allow.type = 'button'
    allow.className = 'dsh-rn2-btn'
    allow.textContent = approval.allowLabel
    const controls = [view, ok, reject, allow]
    const decide = (run: () => Promise<void>): void => {
      if (busy) return
      busy = true
      for (const control of controls) control.disabled = true
      void run().then(() => {
        dismissInAppAlert()
      }, () => {
        busy = false
        for (const control of controls) control.disabled = false
      })
    }
    reject.addEventListener('click', () => { decide(approval.onReject) })
    allow.addEventListener('click', () => { decide(approval.onAllow) })
    // Append the decision pair after the passive View/OK controls.
    actions.append(reject, allow)
  }
  text.append(actions)
  card.append(icon, text)
  if (isModal) {
    container.append(card)
    container.addEventListener('click', (event) => { if (event.target === container) dismissInAppAlert() })
  } else if (approval === undefined) {
    container.append(card)
    const close = document.createElement('button')
    close.type = 'button'
    close.className = 'dsh-rn2-close'
    close.setAttribute('aria-label', labels.close)
    close.textContent = '×'
    close.addEventListener('click', dismissInAppAlert)
    card.append(close)
  }
  host.replaceChildren(container)
  if (isModal) {
    keyListener = (event: KeyboardEvent) => { if (event.key === 'Escape') dismissInAppAlert() }
    document.addEventListener('keydown', keyListener)
  } else {
    dismissTimer = setTimeout(dismissInAppAlert, style === 'banner' ? 8000 : 6000)
  }
  // Never steal keyboard focus for passive toast/banner alerts. Only a modal
  // dialog takes focus, and Escape closes it.
  if (isModal) view.focus({ preventScroll: true })
}
