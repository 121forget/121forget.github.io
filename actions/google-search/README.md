在默认浏览器中打开 Google 搜索结果页。

- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码，中英文关键词均可直接划选使用。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `Google`（内部引用为 `searcher-Google`）绑定到习惯的触发方式。
- 需要可访问 `www.google.com` 的网络环境；若无法访问，可改用同批的「必应」或「DuckDuckGo」动作。
- 常用变体：追加 `&tbm=isch` 搜图片、`&tbm=nws` 搜新闻、追加 `&hl=en` 指定英文界面。
