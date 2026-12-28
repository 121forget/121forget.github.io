在默认浏览器中打开 Instagram 关键词搜索页。

- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码，中英文关键词均可直接划选使用。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `Instagram`（内部引用为 `searcher-Instagram`）绑定到习惯的触发方式。
- 若只想搜话题标签，可将 URL 改为 `https://www.instagram.com/explore/tags/{{selection}}`（标签名不带 `#`）；查看完整结果通常需要登录。
