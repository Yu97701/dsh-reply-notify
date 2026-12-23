// @vitest-environment jsdom
/** The opt-in inline approval card is actionable only when an approval is still live. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { dismissInAppAlert, showInAppAlert } from '../src/client/in-app.ts'

afterEach(() => { dismissInAppAlert() })

describe('in-app approval actions', () => {
  it('calls the live approval answer and dismisses the modal', async () => {
    const onAllow = vi.fn(async () => {})
    const onReject = vi.fn(async () => {})
    showInAppAlert('modal', '任务', '正在申请权限', 'warning',
      { view: '查看', close: '关闭', ok: '知道了' }, () => {}, {
        allowLabel: '允许一次', rejectLabel: '拒绝', onAllow, onReject,
      })
    const buttons = [...document.querySelectorAll('button')]
    const allow = buttons.find(button => button.textContent === '允许一次') as HTMLButtonElement
    expect(allow).toBeTruthy()
    allow.click()
    await Promise.resolve()
    await Promise.resolve()
    expect(onAllow).toHaveBeenCalledTimes(1)
    expect(onReject).not.toHaveBeenCalled()
    expect(document.getElementById('dsh-reply-notify-in-app')?.textContent).toBe('')
  })
})
