# Third-party notices / 第三方来源

## dsh-session-notification (integrated code base)

- Author: dingyi222666
- Source: https://github.com/dingyi222666/dsh-session-notification
- Copyright: Copyright (c) 2026 dingyi222666
- License: MIT
- Used revision: `270a581` (package version 0.2.12)
- What was reused: the event classification engine, notification dispatcher, settings model and form, custom-audio store, Web Audio player scaffolding, tab coordinator, browser-notification wrapper and desktop window-raise host route. These files and the build configuration were adapted for `@local/dsh-reply-notify`; the original plugin's four-style UI, notification copy, model display, original sound recipes and v1 settings migration are additions of this repository.
- Required notice:

```
MIT License

Copyright (c) 2026 dingyi222666

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Design references / 功能对照

These MIT projects were reviewed for feature selection and interaction design; no source files were copied into this release. Their licences and repositories remain with them.

- chaot363, [dsh-notification-focus](https://github.com/chaot363/dsh-notification-focus), MIT — focus-aware rules, consolidated settings, history/TTS/approval actions.
- paleech0, [dsh-notify-desktop](https://github.com/paleech0/dsh-notify-desktop), MIT — Windows-native toast channel, rich per-event signalling and reminder ideas.
- ROYLeXJ, [dsh-notify-tray](https://github.com/ROYLeXJ/dsh-notify-tray), MIT — tray and usage-status scope comparison.

## Pre-existing reply-notify work

The v1.x plugin, its Chinese/English copy, icon, product name, four in-window/system styles, and ten original synthesized sound recipes are this repository's own work and are retained under the same MIT licence.
