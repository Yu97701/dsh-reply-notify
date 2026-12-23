# Reply completion reminder

A community [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) plugin that shows a notification and plays a short chime when the assistant finishes a reply or pauses for a one-time permission request.

Compatible with DSH 0.3.0-rc.4 on Windows Desktop. This is a community plugin, not an official DeepSeek project.

[English](#reply-completion-reminder) | [中文](#中文)

## Installation

### Install from GitHub (recommended)

1. Open DSH → **Plugins** → **Add plugin**.
2. Enter this repository address:
   `https://github.com/Yu97701/dsh-reply-notify`
3. Install, then make sure **Reply completion reminder** is enabled.

The GitHub-address install requires a DSH build with plugin management and Git on the machine. If GitHub is unreachable, use the release zip instead.

### Install from a release zip

1. Download the latest zip from [Releases](https://github.com/Yu97701/dsh-reply-notify/releases).
2. Extract it.
3. Open DSH → **Plugins** → **Add plugin**, and select the extracted `dsh-reply-notify` folder (the folder containing `package.json`).

## Features

- Notifies when the assistant finishes a reply and goes idle, including stopped turns and errors.
- Notifies when the assistant pauses on a one-time permission/approval request.
- Reminder styles: System notification, Top-right toast, Centered dialog, Bottom banner.
- Sounds: Rising success, Crisp ding-dong, Soft chord, Double beep, Wood knock, Confirm request, Urgent triple, Bright bell, Water drop, Power sweep, Silent.
- Separate permission-request notification and sound switches, with its own sound selection.
- Preview and audition buttons on the plugin page.
- Settings are stored locally in the browser and are not synced anywhere.

## Settings

Open **Plugins** → **Reply completion reminder**.

- **General reminder settings**: reminder style and sound volume.
- **Reply completion reminder**: completion sound, **Preview reminder**, **Play sound**.
- **Permission request reminder**: notification/sound toggles, permission sound selector, **Preview permission request**, **Play permission sound**.

Defaults: System notification, volume 70%, completion sound **Rising success**, permission sound **Confirm request**.

## Notes and limitations

- A reminder needs the DSH Web or Desktop page to remain open.
- System notifications on Windows are created without a `tag`; Electron/Chromium otherwise drops toasts whose native tag exceeds 64 characters. If a notification does not report that it was shown within 2 seconds, the plugin falls back to the top-right toast.
- In a normal browser, system notifications need permission for the page. Grant it on the plugin page with **Allow system notifications** (or a preview button); DSH Desktop normally grants it already.
- Permission reminders follow the session's current effective pending interaction. If a higher-priority question or plan review is already pending in the same session, the approval reminder waits until the approval becomes current.
- An approval that is already pending when the plugin loads or reloads is not announced again.
- In-app toast, banner, and dialog notices share one slot, so a newer reminder can replace an older one that is still visible.
- Subagent child sessions do not trigger reminders.
- Opening a notification opens the session; it does not approve a pending permission request.
- Sounds are synthesized in the browser with Web Audio; autoplay rules may delay audio until you have interacted with the page. Nothing is sent anywhere.

## Compatibility

- Tested with DSH 0.3.0-rc.4 on Windows Desktop.
- Package name: `@local/dsh-reply-notify`; it is installed from this repository or a release zip, not from npm.
- The plugin is a DSH bundle; version support depends on the client services it uses.

## License

[MIT](LICENSE). Not affiliated with DeepSeek.

---

## 中文

一个社区维护的 DeepSeek Harness 插件：助手回复完成，或因权限不足暂停等待单次授权时，弹出通知并播放提示音。

适配 DSH 0.3.0-rc.4（Windows 桌面版）。这是社区插件，不是 DeepSeek 官方项目。

### 安装

**从 GitHub 安装（推荐）**

1. 打开 DSH 的「插件」页面。
2. 点「添加插件」，输入仓库地址：
   `https://github.com/Yu97701/dsh-reply-notify`
3. 安装后确认「对话完成提醒」处于开启状态。

用 GitHub 地址安装需要带插件管理的 DSH 版本，以及本机已安装 Git。如果无法访问 GitHub，请下载 Release 压缩包。

**从 Release 压缩包安装**

1. 从 [Releases](https://github.com/Yu97701/dsh-reply-notify/releases) 下载最新压缩包并解压。
2. 在 DSH 点「添加插件」，选择解压后的 `dsh-reply-notify` 文件夹（含 `package.json` 的那一层）。

### 功能

- 助手回复完成、停止或出错结束时提醒。
- 助手暂停等待单次权限/授权时提醒。
- 提醒方式：系统通知、右上角轻提示、居中弹窗、底部横幅。
- 提示音：完成上扬、清脆叮咚、柔和和弦、双声提示、木质敲击、请求确认、紧急三连、清亮铃声、水滴提示、能量上扬、静音。
- 「权限申请提醒」的通知和提示音可分别开关，并可选自己的提示音。
- 插件页提供预览和试听按钮。

### 设置

打开「插件」→「对话完成提醒」：

- **通用提醒设置**：提醒方式、提示音音量。
- **回复完成提醒**：完成提示音、预览提醒、试听提示音。
- **权限申请提醒**：通知/提示音开关、权限申请提示音、预览权限申请提醒、试听权限申请提示音。

默认：系统通知，音量 70%，完成提示音「完成上扬」，权限申请提示音「请求确认」。

### 注意

- 提醒需要保持 DSH 页面/程序打开。
- Windows 系统通知不设置 `tag`（原生 tag 超过 64 字符会被 Electron/Chromium 静默丢弃）；2 秒内没有显示确认时自动回退到右上角轻提示。
- 普通浏览器首次使用系统通知需要在插件页授权；DSH 桌面版通常已授权。
- 权限申请提醒依据会话当前生效的待处理交互。如果已有更高优先级的提问或计划确认，权限申请会在它成为当前交互后再提醒。
- 插件加载或重载时已经存在的权限申请不补发提醒。
- 应用内轻提示/横幅/弹窗共用一个位置，后到的提醒可能替换前一条。
- 子代理（subagent）的子会话不触发提醒。
- 点击通知只打开会话，不会自动批准权限。
- 声音在浏览器里实时合成，没有任何数据外传。

### 许可证

[MIT](LICENSE)。本项目与 DeepSeek 官方无关。
