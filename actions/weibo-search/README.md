在默认浏览器中打开微博搜索结果页。

- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码，中文关键词可直接划选使用。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `微博`（内部引用为 `searcher-微博`）绑定到习惯的触发方式。
- 微博网页版搜索完整结果可能需要登录；如需搜索用户，可将 URL 改为 `https://s.weibo.com/user?q={{selection}}`，话题则可用 `https://s.weibo.com/top/summary?cate=realtimehot`。
