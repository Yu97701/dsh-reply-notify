# DSH 对话提醒

**DeepSeek Harness 的会话提醒插件。** 助手回复完成、出错、向你提问或申请权限时提醒你；以任务名作标题，正文显示模型与状态。**支持与 `dsh-cost-meter` 联动**，在通知标题旁显示本轮估算费用。

适配 DSH 0.3.x（本机基线：Windows 桌面版 0.3.0-rc.4）。社区项目，非 DeepSeek 官方插件。

## 效果预览

![Windows 系统通知：标题显示任务名和本轮费用](docs/images/windows-notification-cost.png)

*系统通知：标题显示任务名和本轮费用；正文显示模型、状态与回复摘要。*

![提醒设置（上）：样式、时机、费用联动与 Webhook](docs/images/settings-reminders-top.png)

*提醒设置（上）：提醒样式、当前会话时机、通知范围、与 dsh-cost-meter 联动的本轮费用和外部 Webhook。*

![提醒设置（下）：催办、静音时段、按会话静音与各类提醒（会话名称已隐去）](docs/images/settings-reminders-bottom.png)

*提醒设置（下）：静音时段、待处理催办、通知内直接审批、按会话静音、音量和四类事件设置（会话名称已隐去）。*

## 功能更新

**事件引擎、每类通知设置、自定义音频、专注/后台判断、子代理等待、多窗口去重和点击唤起**基于 MIT 许可的 [dingyi222666/dsh-session-notification](https://github.com/dingyi222666/dsh-session-notification)；原插件的以下功能继续保留并接入同一套设置：

- **四种呈现方式**：系统通知、右上角轻提示、居中弹窗、底部横幅。
- **14 种合成提示音**：叮咚、低鸣、轻响、警示，以及完成上扬、清脆叮咚、柔和和弦、双声提示、木质敲击、请求确认、紧急三连、清亮铃声、水滴提示、能量上扬。
- **支持与 `dsh-cost-meter` 联动**：安装该插件时，回复完成或出错的标题会显示本轮估算金额，例如「任务完成提示框 · ¥0.1219」。通知通过费用插件提供的本轮费用接口联动显示金额，不在本插件内重复计价。
- **外部 Webhook 推送**：可在设置里填自己的 HTTP(S) Webhook；每条通过开关、时机规则的提醒还会由宿主 POST 一条 JSON（`title`、`body`、`kind`、`sessionId`），可接到自己的手机推送服务。仍需 DSH 运行。
- **更完整的结束状态**：除正常完成与出错外，读取 DSH Host 的 `turn/end` 结束原因，区分 Token 上限、被阻塞、被中止、进程中断，并用对应状态文案提醒（这些情况沿用「回复出错」的开关和音效）。
- **待处理催办与静音时段**：审批或提问一直未处理时按设定分钟数重复提醒（0 为关闭）；本地静音时段内只保留权限申请提醒，可跨午夜。
- **按会话静音**：设置里可选最近的主会话静音，命中的会话跳过全部提醒（包括权限申请）。
- **在提醒里直接审批（可选，默认关闭）**：开启后，权限申请会在 DSH 窗口内显示一张停留的审批卡片，带「允许一次」「拒绝」按钮，直接使用 DSH 当前生效的批准请求；Windows 系统通知本身仍照常弹出，但系统横幅不支持附加按钮（受页面 Notification API 限制）。
- **任务名作标题，模型显示名 + 状态作正文**：如「DeepSeek-V4.1-Flash 已回复」「… 回复出错」「… 等你回答」「… 申请权限，待处理」。
- **内容摘要**：回复完成附最后一段回复，出错附错误信息，提问附问题，权限申请附工具名/原因。
- **v1.x 设置迁移**：旧版选过的样式、提示音、音量以及权限申请开关/音效会自动转成新版设置。

本版不含 TTS 语音、托盘/花费面板和各家 IM 的专项适配；外部推送使用通用 Webhook。

## 功能

- **四类事件**：回复完成、回复出错、向你提问（含计划确认）、等待权限批准。
- **按事件单独设置**：完成、出错、提问、权限四类各有开关和提示音，可各自静音。
- **自定义音频**：每类可选用本地上传的音频替换内置音效。
- **不打扰当前会话**：可设「仅后台或最小化」「切到其他应用时」「始终提醒」；其他会话仍照常提醒。
- **主会话与子代理**：可提醒全部会话、只提醒主会话，或等主会话的子代理全部结束后再提醒完成。
- **音量与试听**：总音量、开关提示音、试听每类音效；也可预览整条提醒。
- **系统通知更可靠**：支持系统通知权限，权限缺失时回退到右上角轻提示；桌面通知若 2 秒内没有显示确认也会回退。
- **点击通知回会话**：点击系统通知会把 DSH 窗口带回前台并打开对应任务；从旧版沿用并升级了桌面唤起路径。
- **多窗口去重**：同一来源的多个页面/标签只提醒一次；应用内提示共用一个位置（后到先显示）。
- **纯本地**：通知偏好与自定义音频只保存在本机，不联网、不需要 API Key。

## 安装

1. 打开 DSH → **插件** → **添加插件**。
2. 输入仓库地址：`https://github.com/Yu97701/dsh-reply-notify`。
3. 安装后确认 **DSH 对话提醒** 处于开启状态。

安装/升级后如界面仍是旧版，请刷新 DSH 页面或重启 DSH。

### 从 v1.x 升级

**先移除旧版，再按上面的方法安装最新版。** 提示音、样式和开关会从旧设置自动迁移；新版第一次启动时如未读到旧设置，则使用新版默认值。

无法访问 GitHub 时，到 [Releases](https://github.com/Yu97701/dsh-reply-notify/releases/latest) 下载最新 zip，解压后在 **添加插件** 中选择含 `package.json` 的 `dsh-reply-notify` 文件夹。

## 设置

打开 **插件** → **DSH 对话提醒**：

- **弹出提醒**：通知总开关；首次用系统通知需授权，应用内样式无需授权。
- **提醒样式**：系统通知 / 右上角轻提示 / 居中弹窗 / 底部横幅。
- **当前会话提醒时机 / 通知范围**：是否在你正看着该会话时也提醒；是否等待子代理。
- **提示音**：总开关、音量。
- **四类事件**：每类单独开关、选声音、上传自定义音频、试听。

默认：开启提醒，样式为系统通知；完成、出错、提问、权限四类都开启，提示音均为「完成上扬」；音量 70%；当前会话也提醒；子代理全部结束后再提醒主会话完成。标题旁显示本轮费用；外部 Webhook、静音时段、通知内直接审批默认关闭。

## 已知边界

- 提醒依赖 DSH 运行；Web 使用时需保持页面打开。
- 应用内提示一次只显示一条，后面的会替换前面的；不会生成历史列表。
- 权限申请提醒只看 DSH 当前生效的待处理交互；如果还有更高优先级的提问或计划确认，要等它成为当前交互才提醒。插件加载前已经存在的审批不会补报。
- 默认不会批准任何权限；只有你主动开启「通知内直接审批」并亲自点击「允许一次 / 拒绝」时，才替你提交这一次决定。
- 「通知内直接审批」只作用于应用内审批卡片；Windows 系统 Toast 本身不能附带允许/拒绝按钮，需回到 DSH 窗口或点击卡片。它默认关闭，开启后也只回答当前仍然有效的单次批准请求。
- 已测试基线：Windows 桌面版 DSH 0.3.0-rc.4；单元测试与构建已通过。其它平台/Web 版未做真机验收。

## 许可证与来源

[MIT](LICENSE) · 第三方说明见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。本项目与 DeepSeek 官方无关。

---

## English

**DSH conversation alerts** for DeepSeek Harness. It notifies you when a reply finishes, fails, asks you something, or waits for permission approval. The task name is the title; the model and status are shown in the body.

The event engine, per-kind settings, custom audio, focus/background handling, subagent-aware completion waits, cross-tab de-duplication and desktop window-raise behavior are based on the MIT-licensed [dingyi222666/dsh-session-notification](https://github.com/dingyi222666/dsh-session-notification). The plugin keeps its four presentation styles (system notification, top-right toast, centered dialog, bottom banner), 14 built-in synthesized sounds, task-title / model / status copy, response/error/question/tool detail, and migration from v1 settings. **It works with `dsh-cost-meter`** to show that turn's estimated cost beside completed/failed titles. An optional generic HTTP(S) webhook posts each allowed alert as JSON through the host; DSH must stay running. Host `turn/end` reasons distinguish token-limit, blocked, aborted and interrupted endings; pending approvals/questions can repeat on a configurable interval, quiet hours can suppress non-permission alerts, per-session mute is available, and opt-in in-window Allow once / Reject buttons are available for live permission requests.

This release does not bundle TTS, tray/spend panels, or service-specific IM connectors; external push is the generic webhook above.

**Install:** DSH → Plugins → Add plugin → `https://github.com/Yu97701/dsh-reply-notify`. If upgrading from v1.x, remove the old plugin first and install the latest one; the old style, sound, volume, and approval switches are migrated to the new settings when available. Refresh the DSH page or restart if the old UI remains.

**Licence:** [MIT](LICENSE). See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). Not affiliated with DeepSeek.
