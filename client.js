window.__ModuleLoader__.load({
  id: '@local/dsh-reply-notify',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'reply-notify';
    const BUNDLE = '@local/dsh-reply-notify';
    const STORAGE_KEY = 'dsh.reply-notify.settings';
    const STYLE_IDS = ['system', 'toast', 'modal', 'banner'];
    const SOUND_IDS = ['success', 'ding', 'soft', 'double', 'wood', 'request', 'urgent', 'bell', 'drop', 'sweep', 'none'];
    const DEFAULTS = {
      style: 'system',
      sound: 'success',
      volume: 70,
      approvalNotify: true,
      approvalSoundEnabled: true,
      approvalSound: 'request',
    };

    const zh = {
      'notify.completedBody': '{model} 已回复',
      'notify.failedBody': '{model} 回复出错',
      'notify.approvalBody': '{model} 申请权限，待处理',
      'notify.noModelCompleted': '助手已回复',
      'notify.noModelFailed': '助手回复出错',
      'notify.noModelApproval': '助手申请权限，待处理',
      'notify.untitledTask': '未命名任务',
      'notify.testTask': '测试任务',
      'ui.view': '查看',
      'ui.handle': '去处理',
      'ui.close': '关闭',
      'ui.ack': '知道了',
      'ui.enableSystem': '开启系统通知',
      'style.system': '系统通知',
      'style.toast': '右上角轻提示',
      'style.modal': '居中弹窗',
      'style.banner': '底部横幅',
      'sound.success': '完成上扬',
      'sound.ding': '清脆叮咚',
      'sound.soft': '柔和和弦',
      'sound.double': '双声提示',
      'sound.wood': '木质敲击',
      'sound.request': '请求确认',
      'sound.urgent': '紧急三连',
      'sound.bell': '清亮铃声',
      'sound.drop': '水滴提示',
      'sound.sweep': '能量上扬',
      'sound.none': '静音',
      'settings.commonSection': '通用提醒设置',
      'settings.completionSection': '回复完成提醒',
      'settings.style': '提醒方式',
      'settings.sound': '完成提示音',
      'settings.volume': '提示音音量',
      'settings.preview': '预览提醒',
      'settings.playSound': '试听提示音',
      'settings.approvalSection': '权限申请提醒',
      'settings.approvalNotify': '权限申请时弹出通知',
      'settings.approvalSoundEnabled': '权限申请时播放提示音',
      'settings.approvalSound': '权限申请提示音',
      'settings.previewApproval': '预览权限申请提醒',
      'settings.playApprovalSound': '试听权限申请提示音',
      'settings.approvalNote': '工具调用需要你单次授权时会触发，使用上面的提醒方式和音量；通知和提示音可以分别关闭。',
      'settings.permissionDefault': '系统通知还没有授权。',
      'settings.grant': '授权系统通知',
      'settings.granted': '系统通知已授权。',
      'settings.denied': '系统通知权限被拒绝，请在浏览器或系统设置中允许后重试。',
      'settings.unsupported': '当前环境不支持系统通知，将改用应用内轻提示。',
      'settings.note': '设置保存在当前浏览器；助手回复结束或请求权限时触发提醒，需要 DSH 页面保持打开。系统通知不可用时会自动改用右上角轻提示。',
    };

    const en = {
      'notify.completedBody': '{model} replied',
      'notify.failedBody': '{model} failed to reply',
      'notify.approvalBody': '{model} is requesting permission and needs your attention',
      'notify.noModelCompleted': 'The assistant replied',
      'notify.noModelFailed': 'The assistant failed to reply',
      'notify.noModelApproval': 'The assistant is requesting permission and needs your attention',
      'notify.untitledTask': 'Untitled task',
      'notify.testTask': 'Test task',
      'ui.view': 'View',
      'ui.handle': 'Review',
      'ui.close': 'Close',
      'ui.ack': 'OK',
      'ui.enableSystem': 'Enable notifications',
      'style.system': 'System notification',
      'style.toast': 'Top-right toast',
      'style.modal': 'Centered dialog',
      'style.banner': 'Bottom banner',
      'sound.success': 'Rising success',
      'sound.ding': 'Crisp ding-dong',
      'sound.soft': 'Soft chord',
      'sound.double': 'Double beep',
      'sound.wood': 'Wood knock',
      'sound.request': 'Confirm request',
      'sound.urgent': 'Urgent triple',
      'sound.bell': 'Bright bell',
      'sound.drop': 'Water drop',
      'sound.sweep': 'Power sweep',
      'sound.none': 'Silent',
      'settings.commonSection': 'General reminder settings',
      'settings.completionSection': 'Reply completion reminder',
      'settings.style': 'Reminder style',
      'settings.sound': 'Completion sound',
      'settings.volume': 'Sound volume',
      'settings.preview': 'Preview reminder',
      'settings.playSound': 'Play sound',
      'settings.approvalSection': 'Permission request reminder',
      'settings.approvalNotify': 'Notification when permission is requested',
      'settings.approvalSoundEnabled': 'Sound when permission is requested',
      'settings.approvalSound': 'Permission request sound',
      'settings.previewApproval': 'Preview permission request',
      'settings.playApprovalSound': 'Play permission sound',
      'settings.approvalNote': 'Fires when a tool call needs your one-time approval, using the reminder style and volume above; notifications and sound can be turned off separately.',
      'settings.permissionDefault': 'System notifications are not authorized yet.',
      'settings.grant': 'Allow system notifications',
      'settings.granted': 'System notifications are authorized.',
      'settings.denied': 'System notification permission was denied. Allow it in the browser or system settings and try again.',
      'settings.unsupported': 'System notifications are not available here; the top-right toast will be used instead.',
      'settings.note': 'Settings are stored in this browser. A reminder fires when the assistant finishes a reply or requests permission while DSH stays open. If a system notification cannot be used, the top-right toast appears instead.',
    };

    function sanitizeSettings(source) {
      const raw = source && typeof source === 'object' ? source : {};
      const style = STYLE_IDS.indexOf(raw.style) >= 0 ? raw.style : DEFAULTS.style;
      const sound = SOUND_IDS.indexOf(raw.sound) >= 0 ? raw.sound : DEFAULTS.sound;
      let volume = typeof raw.volume === 'number' && isFinite(raw.volume) ? Math.round(raw.volume) : DEFAULTS.volume;
      volume = Math.max(0, Math.min(100, volume));
      const approvalNotify = typeof raw.approvalNotify === 'boolean' ? raw.approvalNotify : DEFAULTS.approvalNotify;
      const approvalSoundEnabled = typeof raw.approvalSoundEnabled === 'boolean'
        ? raw.approvalSoundEnabled
        : DEFAULTS.approvalSoundEnabled;
      const approvalSound = SOUND_IDS.indexOf(raw.approvalSound) >= 0
        ? raw.approvalSound
        : DEFAULTS.approvalSound;
      return {
        style: style,
        sound: sound,
        volume: volume,
        approvalNotify: approvalNotify,
        approvalSoundEnabled: approvalSoundEnabled,
        approvalSound: approvalSound,
      };
    }

    function readSettings() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        return sanitizeSettings(raw ? JSON.parse(raw) : null);
      } catch (err) {
        return sanitizeSettings(null);
      }
    }

    function writeSettings(settings) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch (err) {
        // Storage can be unavailable; the in-memory choice still applies until reload.
      }
    }

    function createStore(initial) {
      let current = initial;
      const listeners = new Set();
      return {
        get: function () { return current; },
        getSnapshot: function () { return current; },
        subscribe: function (listener) {
          listeners.add(listener);
          return function () { listeners.delete(listener); };
        },
        set: function (next) {
          const value = typeof next === 'function' ? next(current) : next;
          if (Object.is(value, current)) return;
          current = value;
          listeners.forEach(function (listener) {
            try { listener(); } catch (err) { console.error('[reply-notify] listener failed', err); }
          });
        },
      };
    }

    function notificationPermission() {
      try {
        return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
      } catch (err) {
        return 'unsupported';
      }
    }

    function requestNotificationPermission() {
      if (typeof Notification === 'undefined') return Promise.resolve('unsupported');
      let result;
      try {
        result = Notification.requestPermission();
      } catch (err) {
        return Promise.resolve(notificationPermission());
      }
      if (result && typeof result.then === 'function') {
        return result.then(
          function () { return notificationPermission(); },
          function () { return notificationPermission(); },
        );
      }
      return Promise.resolve(notificationPermission());
    }

    function openSession(ctx, sessionId) {
      if (!sessionId) return;
      try {
        const workspace = ctx.get('uiWorkspace');
        if (workspace && typeof workspace.openSession === 'function') workspace.openSession(sessionId);
      } catch (err) {
        console.warn('[reply-notify] could not open the session', err);
      }
    }

    function showSystemNotification(ctx, title, body, sessionId, openNotifications, onFallback) {
      if (notificationPermission() !== 'granted') return false;
      try {
        // Do not set `tag`: Chromium/Electron builds the native Windows toast
        // tag as `n#<origin>#<tag>`, and silently drops the toast when that
        // full string exceeds 64 characters. Session ids pushed it over the
        // limit, while the preview (no tag) worked. Let Chromium generate a
        // short random token instead.
        const options = { body: body, silent: true };
        const notification = new Notification(title, options);
        if (openNotifications) openNotifications.add(notification);
        let settled = false;
        let fallbackTimer = null;
        const clearFallback = function () {
          if (fallbackTimer !== null) {
            window.clearTimeout(fallbackTimer);
            fallbackTimer = null;
          }
        };
        notification.onshow = function () {
          if (settled) return;
          settled = true;
          clearFallback();
        };
        notification.onerror = function () {
          if (settled) return;
          settled = true;
          clearFallback();
          if (onFallback) onFallback();
        };
        notification.onclose = function () {
          settled = true;
          clearFallback();
          if (openNotifications) openNotifications.delete(notification);
        };
        notification.onclick = function () {
          settled = true;
          clearFallback();
          try {
            window.focus();
            openSession(ctx, sessionId);
          } finally {
            if (openNotifications) openNotifications.delete(notification);
            try { notification.close(); } catch (err) { /* already closed */ }
          }
        };
        // Some Electron/Windows builds never report a silent drop through
        // onerror. If no show callback arrives shortly, fall back to the
        // in-app toast so a completion reminder is always visible.
        fallbackTimer = window.setTimeout(function () {
          fallbackTimer = null;
          if (settled) return;
          settled = true;
          if (onFallback) onFallback();
        }, 2000);
        return true;
      } catch (err) {
        console.warn('[reply-notify] system notification failed', err);
        return false;
      }
    }

    function ensureAudio(audio) {
      if (!audio.ctx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        try {
          audio.ctx = new Ctor();
        } catch (err) {
          return null;
        }
      }
      if (audio.ctx.state === 'suspended') {
        try {
          const resumed = audio.ctx.resume();
          if (resumed && typeof resumed.catch === 'function') resumed.catch(function () {});
        } catch (err) { /* audio stays unavailable */ }
      }
      return audio.ctx;
    }

    function volumeFactor(volume) {
      return Math.max(0, Math.min(100, Number(volume) || 0)) / 100 * 0.9;
    }

    function playTone(ctx, volume, freq, start, duration, options) {
      const opts = options || {};
      const level = volumeFactor(volume);
      if (level <= 0) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(freq, start);
      if (opts.endFreq) osc.frequency.exponentialRampToValueAtTime(opts.endFreq, start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, (opts.gain || 0.15) * level), start + (opts.attack || 0.012));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.03);
    }

    function playNoise(ctx, volume, start, duration, options) {
      const opts = options || {};
      const level = volumeFactor(volume);
      if (level <= 0) return;
      const length = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = opts.freq || 1400;
      filter.Q.value = opts.q || 0.8;
      const gain = ctx.createGain();
      gain.gain.value = (opts.gain || 0.4) * level;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(start);
    }

    function playSound(audio, sound, volume) {
      if (sound === 'none') return;
      const ctx = ensureAudio(audio);
      if (!ctx) return;
      const t = ctx.currentTime + 0.03;
      if (sound === 'success') {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, index) {
          playTone(ctx, volume, freq, t + index * 0.11, index === 3 ? 0.7 : 0.45, { gain: 0.13 });
        });
      } else if (sound === 'ding') {
        playTone(ctx, volume, 987.77, t, 0.5, { gain: 0.16 });
        playTone(ctx, volume, 1318.51, t + 0.13, 0.62, { gain: 0.14 });
        playTone(ctx, volume, 987.77, t, 0.5, { type: 'triangle', gain: 0.04 });
      } else if (sound === 'soft') {
        [261.63, 392, 523.25, 659.25].forEach(function (freq, index) {
          playTone(ctx, volume, freq, t + index * 0.015, 1.5, { gain: index === 0 ? 0.06 : 0.09, attack: 0.09 });
        });
      } else if (sound === 'double') {
        playTone(ctx, volume, 880, t, 0.1, { type: 'square', gain: 0.05 });
        playTone(ctx, volume, 880, t + 0.17, 0.1, { type: 'square', gain: 0.05 });
      } else if (sound === 'wood') {
        playNoise(ctx, volume, t, 0.12, { gain: 0.5, freq: 1500, q: 1.2 });
        playTone(ctx, volume, 220, t, 0.09, { gain: 0.12, attack: 0.004 });
      } else if (sound === 'request') {
        playTone(ctx, volume, 880, t, 0.2, { gain: 0.15 });
        playTone(ctx, volume, 1174.66, t + 0.14, 0.2, { gain: 0.15 });
        playTone(ctx, volume, 880, t + 0.28, 0.45, { gain: 0.15 });
        playTone(ctx, volume, 440, t + 0.28, 0.45, { type: 'triangle', gain: 0.04 });
      } else if (sound === 'urgent') {
        playTone(ctx, volume, 1046.5, t, 0.08, { type: 'square', gain: 0.045 });
        playTone(ctx, volume, 1046.5, t + 0.14, 0.08, { type: 'square', gain: 0.045 });
        playTone(ctx, volume, 1046.5, t + 0.28, 0.08, { type: 'square', gain: 0.045 });
        playTone(ctx, volume, 784, t + 0.45, 0.32, { gain: 0.12 });
      } else if (sound === 'bell') {
        playTone(ctx, volume, 1318.51, t, 0.9, { gain: 0.13 });
        playTone(ctx, volume, 2637.02, t, 0.5, { gain: 0.045 });
        playTone(ctx, volume, 1975.53, t, 0.28, { gain: 0.05 });
        playTone(ctx, volume, 1567.98, t + 0.32, 0.9, { gain: 0.12 });
        playTone(ctx, volume, 3135.96, t + 0.32, 0.4, { gain: 0.035 });
      } else if (sound === 'drop') {
        playTone(ctx, volume, 420, t, 0.16, { gain: 0.16, attack: 0.02, endFreq: 880 });
        playTone(ctx, volume, 1200, t + 0.14, 0.35, { gain: 0.1 });
      } else if (sound === 'sweep') {
        playTone(ctx, volume, 300, t, 0.45, { type: 'triangle', gain: 0.12, endFreq: 1300 });
        playTone(ctx, volume, 1567.98, t + 0.35, 0.4, { gain: 0.12 });
        playTone(ctx, volume, 783.99, t + 0.35, 0.45, { gain: 0.06 });
      }
    }

    const OVERLAY_CSS = `
.dsh-rn-toast, .dsh-rn-banner { position: fixed; display: flex; gap: 11px; padding: 13px; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; color: var(--dsw-alias-label-primary); z-index: 2147483000; box-sizing: border-box; }
.dsh-rn-toast { top: 54px; right: 16px; width: min(330px, calc(100vw - 32px)); align-items: flex-start; animation: dsh-rn-slide-in .28s cubic-bezier(.2, .8, .2, 1); }
.dsh-rn-banner { left: 50%; bottom: 18px; transform: translateX(-50%); width: min(470px, calc(100vw - 32px)); align-items: center; padding: 10px 12px 10px 13px; animation: dsh-rn-banner-in .3s cubic-bezier(.2, .8, .2, 1); }
.dsh-rn-icon { flex: none; width: 28px; height: 28px; border-radius: 50%; border: 1.5px solid var(--dsw-alias-state-success-primary); color: var(--dsw-alias-state-success-primary); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; box-sizing: border-box; }
.dsh-rn-icon-warning { border-color: var(--dsw-alias-state-warn-primary); color: var(--dsw-alias-state-warn-primary); }
.dsh-rn-banner .dsh-rn-icon { width: 24px; height: 24px; font-size: 12px; }
.dsh-rn-body { flex: 1; min-width: 0; }
.dsh-rn-title { font-size: 13.5px; font-weight: 700; margin: 0 0 3px; }
.dsh-rn-desc { font-size: 12px; color: var(--dsw-alias-label-secondary); margin: 0; line-height: 1.55; word-break: break-word; }
.dsh-rn-actions { display: flex; gap: 7px; margin-top: 9px; }
.dsh-rn-banner .dsh-rn-actions { margin-top: 0; flex: none; }
.dsh-rn-btn { font: inherit; font-size: 12px; padding: 5px 11px; border-radius: 8px; cursor: pointer; background: transparent; color: var(--dsw-alias-label-primary); border: 1px solid var(--dsw-alias-border-l2); }
.dsh-rn-btn:hover { border-color: var(--dsw-alias-brand-primary); }
.dsh-rn-btn:focus-visible, .dsh-rn-close:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-rn-close { border: none; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 14px; line-height: 1; padding: 2px 4px; border-radius: 6px; flex: none; }
.dsh-rn-close:hover { color: var(--dsw-alias-label-primary); }
.dsh-rn-backdrop { position: fixed; inset: 0; z-index: 2147483000; background: color-mix(in srgb, var(--dsw-alias-bg-base) 55%, transparent); display: flex; align-items: center; justify-content: center; animation: dsh-rn-fade-in .2s; }
.dsh-rn-modal { width: min(390px, calc(100vw - 32px)); padding: 24px 22px 18px; text-align: center; background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); border-radius: 18px; color: var(--dsw-alias-label-primary); animation: dsh-rn-modal-in .26s cubic-bezier(.2, .8, .2, 1); box-sizing: border-box; }
.dsh-rn-modal .dsh-rn-icon { width: 44px; height: 44px; font-size: 21px; margin: 0 auto 12px; }
.dsh-rn-modal .dsh-rn-title { font-size: 16px; margin-bottom: 6px; }
.dsh-rn-modal-actions { display: flex; gap: 10px; justify-content: center; margin-top: 18px; }
@keyframes dsh-rn-slide-in { from { opacity: 0; transform: translateX(22px); } to { opacity: 1; transform: translateX(0); } }
@keyframes dsh-rn-banner-in { from { opacity: 0; transform: translate(-50%, 14px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes dsh-rn-modal-in { from { opacity: 0; transform: scale(.94); } to { opacity: 1; transform: scale(1); } }
@keyframes dsh-rn-fade-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .dsh-rn-toast, .dsh-rn-banner, .dsh-rn-backdrop, .dsh-rn-modal { animation: none; }
}
`;

    const SETTINGS_CSS = `
.dsh-rns { display: flex; flex-direction: column; gap: 12px; font-size: 13px; color: var(--dsw-alias-label-primary); }
.dsh-rns-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.dsh-rns-section { margin: 6px 0 0; font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.dsh-rns-section.dsh-rns-sep { margin-top: 10px; padding-top: 14px; border-top: 1px solid var(--dsw-alias-border-l1); }
.dsh-rns-check { display: flex; align-items: center; gap: 8px; cursor: pointer; color: var(--dsw-alias-label-primary); }
.dsh-rns-check input { width: 16px; height: 16px; margin: 0; accent-color: var(--dsw-alias-brand-primary); }
.dsh-rns-label { min-width: 96px; color: var(--dsw-alias-label-secondary); }
.dsh-rns select { font: inherit; font-size: 13px; padding: 6px 10px; border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); border: 1px solid var(--dsw-alias-border-l1); min-width: 200px; }
.dsh-rns input[type="range"] { accent-color: var(--dsw-alias-brand-primary); width: 200px; }
.dsh-rns-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.dsh-rns-btn { font: inherit; font-size: 12.5px; padding: 6px 12px; border-radius: 8px; cursor: pointer; background: transparent; color: var(--dsw-alias-label-primary); border: 1px solid var(--dsw-alias-border-l2); }
.dsh-rns-btn:hover { border-color: var(--dsw-alias-brand-primary); }
.dsh-rns-btn:disabled { opacity: .5; cursor: not-allowed; }
.dsh-rns-btn:focus-visible, .dsh-rns select:focus-visible, .dsh-rns input:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-rns-note { margin: 0; font-size: 12px; line-height: 1.65; color: var(--dsw-alias-label-secondary); }
.dsh-rns-ok { color: var(--dsw-alias-state-success-primary); }
.dsh-rns-inline { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
`;

    function NoticeOverlay(props) {
      const notice = props.useNotice(function (value) { return value; });
      const dismiss = props.dismiss;
      const open = props.open;
      const grant = props.grant;
      const t = props.t;
      const modalRef = React.useRef(null);
      const previousFocus = React.useRef(null);

      React.useEffect(function () {
        if (!notice) return undefined;
        if (notice.style !== 'toast' && notice.style !== 'banner') return undefined;
        const timer = window.setTimeout(function () { dismiss(notice.seq); }, 6000);
        return function () { window.clearTimeout(timer); };
      }, [notice]);

      React.useEffect(function () {
        if (!notice || notice.style !== 'modal') return undefined;
        previousFocus.current = document.activeElement;
        const node = modalRef.current;
        if (node) {
          const first = node.querySelector('button:not([disabled])');
          if (first) first.focus();
        }
        const onKey = function (event) {
          if (event.key === 'Escape') { dismiss(notice.seq); return; }
          if (event.key !== 'Tab' || !node) return;
          const focusable = node.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const active = document.activeElement;
          if (event.shiftKey) {
            if (active === first || !node.contains(active)) {
              event.preventDefault();
              last.focus();
            }
          } else if (active === last || !node.contains(active)) {
            event.preventDefault();
            first.focus();
          }
        };
        window.addEventListener('keydown', onKey);
        return function () {
          window.removeEventListener('keydown', onKey);
          const previous = previousFocus.current;
          previousFocus.current = null;
          if (previous && previous !== document.body && typeof previous.focus === 'function') {
            try { previous.focus(); } catch (err) { /* focus target went away */ }
          }
        };
      }, [notice]);

      if (!notice) return null;
      const seq = notice.seq;
      const title = notice.title;
      const body = notice.body;
      const hasSession = Boolean(notice.sessionId);
      const warning = notice.tone === 'warning';
      const iconClass = warning ? 'dsh-rn-icon dsh-rn-icon-warning' : 'dsh-rn-icon';
      const iconGlyph = warning ? '!' : '✓';
      const viewButton = hasSession
        ? h('button', {
            type: 'button', className: 'dsh-rn-btn',
            onClick: function () { open(notice.sessionId); dismiss(seq); },
          }, t(warning ? 'ui.handle' : 'ui.view'))
        : null;
      const grantButton = notice.needsGrant
        ? h('button', {
            type: 'button', className: 'dsh-rn-btn',
            onClick: function () {
              if (typeof grant === 'function') grant();
              dismiss(seq);
            },
          }, t('ui.enableSystem'))
        : null;
      const styleTag = h('style', { dangerouslySetInnerHTML: { __html: OVERLAY_CSS } });

      if (notice.style === 'modal') {
        return h(React.Fragment, null,
          styleTag,
          h('div', {
            key: seq, className: 'dsh-rn-backdrop',
            onClick: function (event) { if (event.target === event.currentTarget) dismiss(seq); },
          },
            h('div', {
              ref: modalRef, className: 'dsh-rn-modal', role: 'dialog', 'aria-modal': 'true',
              'aria-labelledby': 'dsh-rn-modal-title', 'aria-describedby': 'dsh-rn-modal-desc',
            },
              h('span', { className: iconClass, 'aria-hidden': 'true' }, iconGlyph),
              h('div', { id: 'dsh-rn-modal-title', className: 'dsh-rn-title' }, title),
              h('div', { id: 'dsh-rn-modal-desc', className: 'dsh-rn-desc' }, body),
              h('div', { className: 'dsh-rn-modal-actions' },
                h('button', {
                  type: 'button', className: 'dsh-rn-btn',
                  onClick: function () { dismiss(seq); },
                }, t('ui.ack')),
                viewButton,
              ),
            ),
          ),
        );
      }

      if (notice.style === 'banner') {
        return h(React.Fragment, null,
          styleTag,
          h('div', { key: seq, className: 'dsh-rn-banner', role: warning ? 'alert' : 'status' },
            h('span', { className: iconClass, 'aria-hidden': 'true' }, iconGlyph),
            h('div', { className: 'dsh-rn-body' },
              h('div', { className: 'dsh-rn-title' }, title),
              h('div', { className: 'dsh-rn-desc' }, body),
            ),
            (viewButton || grantButton)
              ? h('div', { className: 'dsh-rn-actions' }, viewButton, grantButton)
              : null,
            h('button', {
              type: 'button', className: 'dsh-rn-close', 'aria-label': t('ui.close'),
              onClick: function () { dismiss(seq); },
            }, '✕'),
          ),
        );
      }

      return h(React.Fragment, null,
        styleTag,
        h('div', { key: seq, className: 'dsh-rn-toast', role: warning ? 'alert' : 'status' },
          h('span', { className: iconClass, 'aria-hidden': 'true' }, iconGlyph),
          h('div', { className: 'dsh-rn-body' },
            h('div', { className: 'dsh-rn-title' }, title),
            h('div', { className: 'dsh-rn-desc' }, body),
            (viewButton || grantButton)
              ? h('div', { className: 'dsh-rn-actions' }, viewButton, grantButton)
              : null,
          ),
          h('button', {
            type: 'button', className: 'dsh-rn-close', 'aria-label': t('ui.close'),
            onClick: function () { dismiss(seq); },
          }, '✕'),
        ),
      );
    }

    function SettingsPanel(props) {
      const t = props.t;
      const style = props.useSettings(function (value) { return value.style; });
      const sound = props.useSettings(function (value) { return value.sound; });
      const volume = props.useSettings(function (value) { return value.volume; });
      const approvalNotify = props.useSettings(function (value) { return value.approvalNotify; });
      const approvalSoundEnabled = props.useSettings(function (value) { return value.approvalSoundEnabled; });
      const approvalSound = props.useSettings(function (value) { return value.approvalSound; });
      const [permission, setPermission] = React.useState(notificationPermission);

      React.useEffect(function () {
        const refresh = function () { setPermission(notificationPermission()); };
        window.addEventListener('focus', refresh);
        return function () { window.removeEventListener('focus', refresh); };
      }, []);

      const grant = function () {
        props.requestPermission().then(function () { setPermission(notificationPermission()); });
      };
      const runPreview = function () {
        let result;
        try {
          result = props.preview();
        } catch (err) {
          console.warn('[reply-notify] preview failed', err);
          return;
        }
        Promise.resolve(result).then(
          function () { setPermission(notificationPermission()); },
          function () { setPermission(notificationPermission()); },
        );
      };
      const runApprovalPreview = function () {
        let result;
        try {
          result = props.previewApproval();
        } catch (err) {
          console.warn('[reply-notify] permission preview failed', err);
          return;
        }
        Promise.resolve(result).then(
          function () { setPermission(notificationPermission()); },
          function () { setPermission(notificationPermission()); },
        );
      };

      let permissionLine = null;
      if (style === 'system') {
        if (permission === 'granted') {
          permissionLine = h('p', { className: 'dsh-rns-note dsh-rns-ok' }, t('settings.granted'));
        } else if (permission === 'default') {
          permissionLine = h('p', { className: 'dsh-rns-note dsh-rns-inline' },
            h('span', null, t('settings.permissionDefault')),
            h('button', { type: 'button', className: 'dsh-rns-btn', onClick: grant }, t('settings.grant')),
          );
        } else if (permission === 'denied') {
          permissionLine = h('p', { className: 'dsh-rns-note' }, t('settings.denied'));
        } else {
          permissionLine = h('p', { className: 'dsh-rns-note' }, t('settings.unsupported'));
        }
      }
      const approvalSoundActive = approvalSoundEnabled && approvalSound !== 'none';

      return h('div', { className: 'dsh-rns' },
        h('style', { dangerouslySetInnerHTML: { __html: SETTINGS_CSS } }),
        h('div', { className: 'dsh-rns-section' }, t('settings.commonSection')),
        h('div', { className: 'dsh-rns-row' },
          h('label', { className: 'dsh-rns-label', htmlFor: 'dsh-rn-style' }, t('settings.style')),
          h('select', {
            id: 'dsh-rn-style', value: style,
            onChange: function (event) { props.save({ style: event.target.value }); },
          }, STYLE_IDS.map(function (id) {
            return h('option', { key: id, value: id }, t('style.' + id));
          })),
        ),
        h('div', { className: 'dsh-rns-row' },
          h('label', { className: 'dsh-rns-label', htmlFor: 'dsh-rn-volume' }, t('settings.volume')),
          h('input', {
            id: 'dsh-rn-volume', type: 'range', min: 0, max: 100, step: 1, value: volume,
            onChange: function (event) { props.save({ volume: Number(event.target.value) }); },
          }),
          h('span', null, volume + '%'),
        ),
        permissionLine,
        h('div', { className: 'dsh-rns-section dsh-rns-sep' }, t('settings.completionSection')),
        h('div', { className: 'dsh-rns-row' },
          h('label', { className: 'dsh-rns-label', htmlFor: 'dsh-rn-sound' }, t('settings.sound')),
          h('select', {
            id: 'dsh-rn-sound', value: sound,
            onChange: function (event) { props.save({ sound: event.target.value }); },
          }, SOUND_IDS.map(function (id) {
            return h('option', { key: id, value: id }, t('sound.' + id));
          })),
        ),
        h('div', { className: 'dsh-rns-actions' },
          h('button', { type: 'button', className: 'dsh-rns-btn', onClick: runPreview }, t('settings.preview')),
          h('button', {
            type: 'button', className: 'dsh-rns-btn',
            disabled: sound === 'none',
            onClick: function () { props.playSound(sound); },
          }, t('settings.playSound')),
        ),
        h('div', { className: 'dsh-rns-section dsh-rns-sep' }, t('settings.approvalSection')),
        h('label', { className: 'dsh-rns-check', htmlFor: 'dsh-rn-approval-notify' },
          h('input', {
            id: 'dsh-rn-approval-notify', type: 'checkbox', checked: approvalNotify,
            onChange: function (event) { props.save({ approvalNotify: event.target.checked }); },
          }),
          h('span', null, t('settings.approvalNotify')),
        ),
        h('label', { className: 'dsh-rns-check', htmlFor: 'dsh-rn-approval-sound-enabled' },
          h('input', {
            id: 'dsh-rn-approval-sound-enabled', type: 'checkbox', checked: approvalSoundEnabled,
            onChange: function (event) { props.save({ approvalSoundEnabled: event.target.checked }); },
          }),
          h('span', null, t('settings.approvalSoundEnabled')),
        ),
        h('div', { className: 'dsh-rns-row' },
          h('label', { className: 'dsh-rns-label', htmlFor: 'dsh-rn-approval-sound' }, t('settings.approvalSound')),
          h('select', {
            id: 'dsh-rn-approval-sound', value: approvalSound,
            disabled: !approvalSoundEnabled,
            onChange: function (event) { props.save({ approvalSound: event.target.value }); },
          }, SOUND_IDS.map(function (id) {
            return h('option', { key: id, value: id }, t('sound.' + id));
          })),
        ),
        h('div', { className: 'dsh-rns-actions' },
          h('button', {
            type: 'button', className: 'dsh-rns-btn',
            disabled: !approvalNotify && !approvalSoundActive,
            onClick: runApprovalPreview,
          }, t('settings.previewApproval')),
          h('button', {
            type: 'button', className: 'dsh-rns-btn',
            disabled: !approvalSoundEnabled || approvalSound === 'none',
            onClick: function () { props.playApprovalSound(approvalSound); },
          }, t('settings.playApprovalSound')),
        ),
        h('p', { className: 'dsh-rns-note' }, t('settings.approvalNote')),
        h('p', { className: 'dsh-rns-note' }, t('settings.note')),
      );
    }

    return {
      inject: ['sessions', 'uiSession', 'uiSession.sessionStatus', 'locale', 'slots'],
      apply(ctx) {
        ctx.effect(function () {
          return ctx.locale.register(NS, { zh: zh, en: en });
        }, 'reply-notify: locale');
        const t = ctx.locale.bind(NS);

        const settingsStore = createStore(readSettings());
        const noticeStore = createStore(null);
        const audio = { ctx: null };
        const systemNotifications = new Set();
        let noticeSeq = 0;
        const modelNames = new Map();
        let modelsRemote = null;
        let modelCatalogAt = 0;
        let modelCatalogLoading = false;

        function loadModelCatalog() {
          if (modelCatalogLoading || !modelsRemote) return;
          const now = Date.now();
          if (modelCatalogAt > 0 && now - modelCatalogAt < 5 * 60 * 1000) return;
          modelCatalogLoading = true;
          Promise.resolve()
            .then(function () { return modelsRemote.catalog(); })
            .then(function (response) {
              if (!response || !response.ok || !response.value || !Array.isArray(response.value.groups)) return;
              const next = new Map();
              response.value.groups.forEach(function (group) {
                if (!group || !Array.isArray(group.models)) return;
                group.models.forEach(function (model) {
                  if (!model || model.id === undefined) return;
                  next.set(String(group.id) + '\u0000' + String(model.id), String(model.name || model.id));
                });
              });
              modelNames.clear();
              next.forEach(function (value, key) { modelNames.set(key, value); });
              modelCatalogAt = Date.now();
            })
            .catch(function () { /* model names are optional; fall back to model ids */ })
            .finally(function () { modelCatalogLoading = false; });
        }

        ctx.inject(['remote', 'remote.models'], function (scope) {
          scope.effect(function () {
            modelsRemote = scope.remote.models;
            loadModelCatalog();
            return function () { modelsRemote = null; };
          }, 'reply-notify: model catalog');
        });

        function showNotice(style, sessionId, title, body, needsGrant, tone) {
          noticeSeq += 1;
          noticeStore.set({
            seq: noticeSeq,
            style: style,
            sessionId: sessionId,
            title: title,
            body: body,
            needsGrant: Boolean(needsGrant),
            tone: tone || 'success',
          });
        }

        function dismissNotice(seq) {
          const current = noticeStore.get();
          if (current && (seq === undefined || current.seq === seq)) noticeStore.set(null);
        }

        function saveSettings(patch) {
          const next = sanitizeSettings(Object.assign({}, settingsStore.get(), patch));
          settingsStore.set(next);
          writeSettings(next);
        }

        function sessionTitleFor(sessionId) {
          try {
            const list = ctx.sessions.list.getSnapshot();
            const row = list && list.byId && list.byId[sessionId];
            return row && typeof row.displayTitle === 'string' ? row.displayTitle : '';
          } catch (err) {
            return '';
          }
        }

        function isTrackedSession(sessionId) {
          try {
            const list = ctx.sessions.list.getSnapshot();
            if (!list || !list.byId) return true;
            const row = list.byId[sessionId];
            if (row && row.origin === 'subagent') return false;
            if (list.phase === 'ready' && !row) return false;
            return true;
          } catch (err) {
            return true;
          }
        }

        function sessionModelSelection(sessionId) {
          try {
            const list = ctx.sessions.list.getSnapshot();
            if (!list) return null;
            const snapshot = list.projectionsBySession && list.projectionsBySession[sessionId];
            const row = list.byId && list.byId[sessionId];
            const projection = (snapshot && snapshot.values && snapshot.values.modelSelection)
              || (row && row.projectionValues && row.projectionValues.modelSelection);
            if (!projection) return null;
            return projection.lastUsed || projection.next || null;
          } catch (err) {
            return null;
          }
        }

        function modelLabelFor(sessionId) {
          const selection = sessionModelSelection(sessionId);
          if (!selection) return '';
          const key = String(selection.provider) + '\u0000' + String(selection.model);
          let label = modelNames.get(key);
          if (!label) {
            loadModelCatalog();
            label = modelNames.get(key);
          }
          return label || String(selection.model || '');
        }

        function previewModelLabel() {
          loadModelCatalog();
          try {
            const list = ctx.sessions.list.getSnapshot();
            if (!list || !list.byId) return '';
            const ids = Array.isArray(list.ids) ? list.ids : Object.keys(list.byId);
            const rows = ids.map(function (id) { return list.byId[id]; })
              .filter(function (row) { return Boolean(row) && row.origin !== 'subagent'; });
            rows.sort(function (left, right) {
              return (Number(right.updatedAt) || 0) - (Number(left.updatedAt) || 0);
            });
            for (let i = 0; i < rows.length; i++) {
              const label = modelLabelFor(rows[i].id);
              if (label) return label;
            }
          } catch (err) {
            // Fall through to the generic assistant label.
          }
          return '';
        }

        function buildMessage(kind, sessionId, isTest) {
          const title = isTest ? t('notify.testTask') : (sessionTitleFor(sessionId) || t('notify.untitledTask'));
          const model = isTest ? previewModelLabel() : modelLabelFor(sessionId);
          const key = kind === 'approval'
            ? (model ? 'notify.approvalBody' : 'notify.noModelApproval')
            : kind === 'failed'
              ? (model ? 'notify.failedBody' : 'notify.noModelFailed')
              : (model ? 'notify.completedBody' : 'notify.noModelCompleted');
          return { title: title, body: model ? t(key, { model: model }) : t(key) };
        }

        function deliverNotification(style, sessionId, title, body, tone) {
          if (style === 'system') {
            const fallback = function () {
              showNotice('toast', sessionId, title, body, notificationPermission() === 'default', tone);
            };
            const shown = showSystemNotification(ctx, title, body, sessionId, systemNotifications, fallback);
            if (!shown) fallback();
          } else {
            showNotice(style, sessionId, title, body, false, tone);
          }
        }

        function fireCompletion(sessionId, isTest, failed) {
          const settings = settingsStore.get();
          const message = buildMessage(failed ? 'failed' : 'completed', sessionId, isTest);
          deliverNotification(settings.style, sessionId, message.title, message.body, failed ? 'warning' : 'success');

          if (settings.sound !== 'none') {
            try {
              playSound(audio, settings.sound, settings.volume);
            } catch (err) {
              console.warn('[reply-notify] could not play the sound', err);
            }
          }
        }

        function fireApproval(sessionId, isTest) {
          const settings = settingsStore.get();
          const message = buildMessage('approval', sessionId, isTest);

          if (settings.approvalNotify) {
            deliverNotification(settings.style, sessionId, message.title, message.body, 'warning');
          }
          if (settings.approvalSoundEnabled && settings.approvalSound !== 'none') {
            try {
              playSound(audio, settings.approvalSound, settings.volume);
            } catch (err) {
              console.warn('[reply-notify] could not play the permission sound', err);
            }
          }
        }

        function preview() {
          const settings = settingsStore.get();
          if (settings.style === 'system' && notificationPermission() === 'default') {
            return requestNotificationPermission().then(function () { fireCompletion(null, true, false); });
          }
          fireCompletion(null, true, false);
          return Promise.resolve();
        }

        function previewApproval() {
          const settings = settingsStore.get();
          if (settings.approvalNotify && settings.style === 'system' && notificationPermission() === 'default') {
            return requestNotificationPermission().then(function () { fireApproval(null, true); });
          }
          fireApproval(null, true);
          return Promise.resolve();
        }

        ctx.effect(function () {
          const prime = function () { ensureAudio(audio); };
          window.addEventListener('pointerdown', prime, { passive: true });
          window.addEventListener('keydown', prime, { passive: true });
          return function () {
            window.removeEventListener('pointerdown', prime);
            window.removeEventListener('keydown', prime);
            if (audio.ctx && typeof audio.ctx.close === 'function') {
              try { audio.ctx.close(); } catch (err) { /* already closed */ }
            }
            audio.ctx = null;
          };
        }, 'reply-notify: audio');

        ctx.effect(function () {
          return function () {
            systemNotifications.forEach(function (notification) {
              try { notification.close(); } catch (err) { /* already closed */ }
            });
            systemNotifications.clear();
          };
        }, 'reply-notify: system notifications');

        ctx.effect(function () {
          const onStorage = function (event) {
            if (event.key === STORAGE_KEY || event.key === null) settingsStore.set(readSettings());
          };
          window.addEventListener('storage', onStorage);
          return function () { window.removeEventListener('storage', onStorage); };
        }, 'reply-notify: settings sync');

        ctx.effect(function () {
          const status = ctx.uiSession.sessionStatus;
          let initialized = false;
          let previous = new Map();
          const seenApprovals = new WeakSet();

          const onChange = function () {
            const snapshot = status.getSnapshot();
            if (!initialized) {
              initialized = true;
              previous = new Map(snapshot);
              snapshot.forEach(function (current) {
                if (current.pendingInteraction && current.pendingInteraction.kind === 'approval') {
                  seenApprovals.add(current.pendingInteraction);
                }
              });
              return;
            }
            snapshot.forEach(function (current, sessionId) {
              const before = previous.get(sessionId);
              if (before && before.running === true
                && current.running === false
                && !current.pendingInteraction
                && isTrackedSession(sessionId)) {
                fireCompletion(sessionId, false, current.completionFailed === true);
              }
              const pending = current.pendingInteraction;
              if (pending && pending.kind === 'approval' && !seenApprovals.has(pending)) {
                seenApprovals.add(pending);
                if (isTrackedSession(sessionId)) fireApproval(sessionId, false);
              }
            });
            previous = new Map(snapshot);
          };

          onChange();
          const unsubscribe = status.subscribe(onChange);
          return function () { unsubscribe(); };
        }, 'reply-notify: reminder watcher');

        ctx.effect(function () {
          return ctx.slots.inject('shell.overlay', function () {
            return ctx.slots.register({
              name: 'shell.overlay',
              id: 'reply-notify-overlay',
              order: 105,
              locale: NS,
              inject: function () {
                return {
                  hooks: { notice: noticeStore },
                  dismiss: dismissNotice,
                  open: function (sessionId) { openSession(ctx, sessionId); },
                  grant: requestNotificationPermission,
                };
              },
            }, NoticeOverlay);
          });
        }, 'reply-notify: overlay slot');

        ctx.effect(function () {
          return ctx.slots.inject('plugins.bundle.config', function () {
            return ctx.slots.register({
              name: 'plugins.bundle.config',
              key: BUNDLE,
              order: 100,
              locale: NS,
              inject: function () {
                return {
                  hooks: { settings: settingsStore },
                  save: saveSettings,
                  preview: preview,
                  previewApproval: previewApproval,
                  playSound: function (soundId) {
                    try {
                      playSound(audio, soundId, settingsStore.get().volume);
                    } catch (err) {
                      console.warn('[reply-notify] could not play the sound', err);
                    }
                  },
                  playApprovalSound: function (soundId) {
                    try {
                      playSound(audio, soundId, settingsStore.get().volume);
                    } catch (err) {
                      console.warn('[reply-notify] could not play the permission sound', err);
                    }
                  },
                  requestPermission: requestNotificationPermission,
                };
              },
            }, SettingsPanel);
          });
        }, 'reply-notify: settings slot');
      },
    };
  },
});
