# DSH 对话提醒

**DeepSeek Harness 的会话提醒插件。** 助手回复完成、出错、向你提问或申请权限时提醒你；以任务名作标题，正文显示模型与状态。v2.0 以社区成熟开源实现为基座，整合了更适合桌面使用的提醒能力。

适配 DSH 0.3.x（本机基线：Windows 桌面版 0.3.0-rc.4）。社区项目，非 DeepSeek 官方插件。

## v2.0 整合版做了什么

这一版不再把所有通知逻辑重新写一遍。**事件引擎、每类通知设置、自定义音频、专注/后台判断、子代理等待、多窗口去重和点击唤起**来自 MIT 许可的 [dingyi222666/dsh-session-notification](https://github.com/dingyi222666/dsh-session-notification)，并在其上重新接入原插件的差异：

- **四种呈现方式**：系统通知、右上角轻提示、居中弹窗、底部横幅。
- **原插件的 10 种合成提示音**：完成上扬、清脆叮咚、柔和和弦、双声提示、木质敲击、请求确认、紧急三连、清亮铃声、水滴提示、能量上扬；连同整合来的 4 种，共 14 种内置音效。
- **任务名作标题，模型显示名 + 状态作正文**：如「DeepSeek-V4.1-Flash 已回复」「… 回复出错」「… 等你回答」「… 申请权限，待处理」。
- **内容摘要**：回复完成附最后一段回复，出错附错误信息，提问附问题，权限申请附工具名/原因。
- **v1.x 设置迁移**：旧版选过的样式、提示音、音量以及权限申请开关/音效会自动转成新版设置。

整合时做了去重：没有把同类插件里互相重复的通知引擎、托盘、语音、聊天软件推送等整套再装一遍。**TTS 语音、托盘/花费面板、IM/Webhook 推送不在此版范围内**；它们要么超出「通知提醒」本身，要么依赖额外的系统组件或外部账号。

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

默认：开启提醒，样式为系统通知；完成→「叮咚」、出错→「低鸣」、提问→「轻响」、权限→「警示」；音量 70%；当前会话仅在后台/最小化时提醒；子代理全部结束后再提醒主会话完成。

## 已知边界

- 提醒依赖 DSH 运行；Web 使用时需保持页面打开。
- 应用内提示一次只显示一条，后面的会替换前面的；不会生成历史列表。
- 权限申请提醒只看 DSH 当前生效的待处理交互；如果还有更高优先级的提问或计划确认，要等它成为当前交互才提醒。插件加载前已经存在的审批不会补报。
- 插件只负责提醒，不会替你批准权限。
- 已测试基线：Windows 桌面版 DSH 0.3.0-rc.4；后端引擎的原有单元测试 + 本插件整合改动均已通过。其它平台/Web 版未做真机验收。

## 许可证与整合来源

[MIT](LICENSE) · 第三方说明见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。本项目与 DeepSeek 官方无关。

---

## English

**DSH conversation alerts** for DeepSeek Harness. It notifies you when a reply finishes, fails, asks you something, or waits for permission approval. The task name is the title; the model and status are shown in the body.

v2.0 is an integration release. The event engine, per-kind settings, custom audio, focus/background handling, subagent-aware completion waits, cross-tab de-duplication and desktop window-raise behavior come from the MIT-licensed [dingyi222666/dsh-session-notification](https://github.com/dingyi222666/dsh-session-notification). On top of that base we restored and merged the distinctive reply-notify features: four presentation styles (system notification, top-right toast, centered dialog, bottom banner), ten original synthesized sounds (14 built-ins total), task-title / model / status copy, response/error/question/tool detail, and migration from v1 settings.

Other peers' duplicate engines, tray and spend panels, TTS, and IM/webhook push are intentionally not bundled here: they either duplicate the chosen engine or need extra system components or external accounts.

**Install:** DSH → Plugins → Add plugin → `https://github.com/Yu97701/dsh-reply-notify`. If upgrading from v1.x, remove the old plugin first and install the latest one; the old style, sound, volume, and approval switches are migrated to the new settings when available. Refresh the DSH page or restart if the old UI remains.

**Licence:** [MIT](LICENSE). See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). Not affiliated with DeepSeek.
