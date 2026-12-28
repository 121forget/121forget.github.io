在默认浏览器中打开 Amazon（美国站）商品搜索结果页。

- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码，中英文关键词均可直接划选使用。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `Amazon`（内部引用为 `searcher-Amazon`）绑定到习惯的触发方式。
- 若常逛其他地区站点，可将域名改为 `www.amazon.co.jp`、`www.amazon.co.uk` 等。
