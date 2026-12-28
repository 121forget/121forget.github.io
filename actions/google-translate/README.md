在默认浏览器中打开 Google 翻译并自动翻译选中的文本，默认译为简体中文。

- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码，整句或段落均可划选使用。
- `sl=auto` 表示自动识别源语言，`tl=zh-CN` 表示目标为简体中文；如需译为英文可将 `tl=zh-CN` 改为 `tl=en`。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `Google 翻译`（内部引用为 `searcher-Google 翻译`）绑定到习惯的触发方式。
- 提示：需要可正常访问 `translate.google.com` 的网络环境。
