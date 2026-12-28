在默认浏览器中检索小宇宙（xiaoyuzhoufm.com）的公开播客页面。

- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码；`site:xiaoyuzhoufm.com` 为固定站内限定条件，检索结果来自百度索引的小宇宙播客与单集页面。
- 背景：小宇宙官网目前未开放公开网页版站内搜索（`www.xiaoyuzhoufm.com/search` 返回 404，`/web` 跳转至 App 下载页），因此采用搜索引擎站内限定方式实现等效查找。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `小宇宙`（内部引用为 `searcher-小宇宙`）绑定到习惯的触发方式。
- 如需在小宇宙 App 内搜索与收听，请直接使用 App；若希望更换为其他搜索引擎的站内限定，可将域名与参数替换为 `https://www.google.com/search?q=site%3Axiaoyuzhoufm.com%20{{selection}}`。
