# DSH 对话提醒

**DeepSeek Harness 的轻量提醒插件 · 只做两件事：助手回复完成时，通过桌面系统通知提醒你回来看；助手等待单次权限批准时，提醒你回来处理。**

适配 DSH 0.3.0-rc.4（Windows 桌面版已验证）。社区项目，非 DeepSeek 官方插件。

[功能](#功能) · [安装](#安装) · [设置](#设置) · [English](#english)

## 效果预览

![Windows 桌面右下角的 DeepSeek Harness 通知](docs/images/windows-system-notification.png)

*Windows 桌面系统通知示例：标题显示任务名，正文显示模型与状态（图中为「任务完成提示框和提示音插件」/「DeepSeek-V4.1-Flash 已回复」）。*

## 它是怎么提醒你的

默认使用 **桌面系统通知**：Windows 会在屏幕右下角弹出 DeepSeek Harness 的通知横幅，效果类似桌面版微信/QQ 的消息提示；即使你在看别的软件、DSH 不在前台，也能看到（需保持 DSH 运行）。

也可以改成 **应用内提示**：只显示在 DSH 窗口内，可选右上角轻提示、居中弹窗或底部横幅。

通知内容会直接写明是哪件事、哪个模型、什么状态：

- 回复完成：标题是任务名，正文如「DeepSeek-V4.1-Flash 已回复」。
- 回复出错：正文如「DeepSeek-V4.1-Flash 回复出错」。
- 等待权限：正文如「Qwen4-35B-A3B … 申请权限，待处理」。

任务名取自 DSH 会话标题；模型名优先取当前模型目录里的显示名，取不到时回退为模型 ID。

## 功能

- **两类关键时刻**：助手回复完成 / 停止 / 出错时提醒；等待单次权限批准时也提醒。
- **任务、模型、状态一目了然**：标题是任务（会话）名，正文显示实际回复的模型和「已回复 / 回复出错 / 申请权限，待处理」。
- **4 种提醒样式**：桌面系统通知、右上角轻提示、居中弹窗、底部横幅。
- **10 种提示音 + 静音**：完成提醒和权限申请可各选各的音效，音量可调，支持预览试听。
- **权限申请独立开关**：通知与提示音可分别开启/关闭，并可选独立的权限申请提示音。
- **显示兜底**：系统通知不可用或 2 秒内未确认显示时，自动改用应用内右上角轻提示。
- **纯本地**：不联网、不需要 API Key；提示音由 Web Audio 实时合成。

## 不只是“回复完成弹通知”

- 除了回复完成，还覆盖等待单次权限批准的暂停时刻——任务不会悄悄卡在授权上。
- 不只桌面通知：也提供三种 DSH 窗口内的提示样式。
- 权限申请的通知和提示音可分别开关，还可各自选择提示音。

## 安装

### 从 GitHub 安装（推荐）

1. 打开 DSH → **插件** → **添加插件**。
2. 输入仓库地址：`https://github.com/Yu97701/dsh-reply-notify`
3. 安装后确认 **DSH 对话提醒** 处于开启状态。

用 GitHub 地址安装需要带插件管理的 DSH 版本，以及本机已安装 Git。如果无法访问 GitHub，请用下面的 Release 压缩包。

### 从 Release 压缩包安装

1. 从 [Releases](https://github.com/Yu97701/dsh-reply-notify/releases) 下载最新的 zip 并解压。
2. 在 DSH → **插件** → **添加插件** 里选择解压后的 `dsh-reply-notify` 文件夹（含 `package.json` 的那一层）。

## 设置

打开 **插件** → **DSH 对话提醒**：

- **通用提醒设置**：提醒方式、提示音音量。
- **回复完成提醒**：完成提示音、预览提醒、试听提示音。
- **权限申请提醒**：权限申请时弹出通知/播放提示音开关、权限申请提示音、预览权限申请提醒、试听权限申请提示音。

默认：桌面系统通知（设置项「系统通知」）、音量 70%、完成提示音「完成上扬」、权限申请提示音「请求确认」。

![插件设置页](docs/images/settings-permission-reminder.png)

*插件设置页：权限申请通知与提示音可分别开关，可选择提示音并预览、试听。*

## 注意与限制

- 提醒需要保持 DSH 运行；Web 版需要保持页面打开。
- Windows 系统通知不设置 `tag`（原生 tag 超过 64 字符会被 Electron/Chromium 静默丢弃）；系统通知 2 秒内没有显示确认时自动回退到应用内右上角轻提示。
- 普通浏览器首次使用系统通知需要在该插件页面授权；DSH 桌面版通常已授权。
- 权限申请提醒依据会话当前生效的待处理交互。如果已有更高优先级的提问或计划确认，权限申请会在它成为当前交互后再提醒。
- 插件加载或重载时已经存在的权限申请不补发提醒。
- 应用内轻提示 / 横幅 / 弹窗共用一个位置，后到的提醒可能替换前一条。
- 子代理（subagent）的子会话不触发提醒。
- 插件不会自动批准权限；回到 DSH 后请自己确认或拒绝。
- 提示音在浏览器里实时合成；浏览器自动播放策略可能要求你先与页面交互一次。插件不发送任何数据。

## 兼容性

- 已在 Windows 桌面版 DeepSeek Harness 0.3.0-rc.4 测试。
- 包名：`@local/dsh-reply-notify`；通过本仓库或 Release zip 安装，未发布到 npm。
- 本插件是 DSH bundle，实际可用性取决于客户端提供的插件服务。

## 许可证

[MIT](LICENSE)。与 DeepSeek 官方无关。

---

## English

### DSH conversation alerts

A lightweight DeepSeek Harness plugin that does exactly two things: nudges you with a desktop system notification when the assistant finishes, stops, or fails a reply, and alerts you when it is waiting for a one-time permission approval.

Tested with DSH 0.3.0-rc.4 on Windows Desktop. Community project, not affiliated with DeepSeek.

### Preview

![DeepSeek Harness notification in the bottom-right corner of Windows](docs/images/windows-system-notification.png)

*Example of a Windows desktop notification: the task name is the title, and the body shows the model and status (“DeepSeek-V4.1-Flash replied”).*

### How it notifies you

By default it uses a **Windows desktop notification**: a DeepSeek Harness banner in the bottom-right corner of your screen, like a desktop messaging notification. It remains visible while another app is in front (DSH must stay running).

You can instead use **in-app prompts** inside DSH: a top-right toast, a centered dialog, or a bottom banner.

The notification states the task, model, and status:

- Reply finished: the title is the task name; the body reads e.g. “DeepSeek-V4.1-Flash replied”.
- Reply error: “DeepSeek-V4.1-Flash failed to reply”.
- Permission request: “Qwen4-35B-A3B … is requesting permission and needs your attention”.

The task name comes from the DSH session title. The model name comes from the model catalog's display name, falling back to the model ID.

### Features

- Two trigger points: when the assistant finishes, stops, or errors a reply; and when it pauses for a one-time permission approval.
- **Informative notifications**: the title is the task (session) name; the body shows the model and status — “replied”, “failed to reply”, or “is requesting permission and needs your attention”.
- Four alert styles: Windows desktop notification, top-right toast, centered dialog, bottom banner.
- Ten built-in sounds plus silent, with separate choices for reply completion and permission requests, adjustable volume, preview, and audition.
- Separate notification and sound toggles for permission requests, with their own sound selector.
- If the system notification cannot be shown or does not confirm display within 2 seconds, the plugin falls back to the in-app top-right toast.
- Fully local: no network requests, no API key; sounds are synthesized in the browser with Web Audio.

### Not just another completion toast

- Covers the pause while waiting for a one-time permission approval, not only the end of a turn.
- Offers three in-app prompt styles besides the desktop notification.
- Permission notifications and sound are independently switchable, each with its own sound choice.

### Installation

**From GitHub (recommended)**

1. Open DSH → **Plugins** → **Add plugin**.
2. Enter `https://github.com/Yu97701/dsh-reply-notify`.
3. Install and make sure **DSH conversation alerts** is enabled.

Installing from the GitHub address requires a DSH build with plugin management and Git on the machine. If GitHub is unreachable, use the release zip.

**From a release zip**

1. Download the latest zip from [Releases](https://github.com/Yu97701/dsh-reply-notify/releases) and extract it.
2. In DSH → **Plugins** → **Add plugin**, select the extracted `dsh-reply-notify` folder (the one containing `package.json`).

### Settings

Open **Plugins** → **DSH conversation alerts**:

- **General reminder settings**: reminder style and sound volume.
- **Reply completion reminder**: completion sound, preview reminder, play sound.
- **Permission request reminder**: notification and sound toggles, permission sound selector, preview permission request, play permission sound.

Defaults: desktop system notification, 70% volume, completion sound **Rising success**, permission request sound **Confirm request**.

![Plugin settings](docs/images/settings-permission-reminder.png)

*Plugin settings: switch permission-request notifications and sound separately, choose a sound, and preview or audition it.*

### Notes and limitations

- DSH must stay running; for the Web version, keep the page open.
- Windows desktop notifications are created without a `tag` (Electron/Chromium silently drops toasts whose native tag exceeds 64 characters); if a notification does not confirm display within 2 seconds, the plugin falls back to the in-app top-right toast.
- In a normal browser, system notifications need permission for the page. Grant it on the plugin page; DSH Desktop normally grants it already.
- Permission reminders follow the session's current effective pending interaction. If a higher-priority question or plan review is already pending in the same session, the approval reminder waits until the approval becomes current.
- An approval already pending when the plugin loads or reloads is not announced again.
- In-app toast, banner, and dialog notices share one slot, so a newer reminder may replace an older one that is still visible.
- Subagent child sessions do not trigger reminders.
- The plugin never approves a permission request; handle it in DSH yourself.
- Sounds are synthesized in the browser with Web Audio; autoplay rules may delay audio until you interact with the page. The plugin sends no data anywhere.

### Compatibility

- Tested with DSH 0.3.0-rc.4 on Windows Desktop.
- Package name: `@local/dsh-reply-notify`; install from this repository or a release zip, not from npm.
- This plugin is a DSH bundle; support depends on the client services it uses.

### License

[MIT](LICENSE). Not affiliated with DeepSeek.
