在默认浏览器中打开豆瓣全站搜索结果页，涵盖图书、电影、音乐、小组等条目。

- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码，中文关键词可直接划选使用。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `豆瓣搜索`（内部引用为 `searcher-豆瓣搜索`）绑定到习惯的触发方式。
- 若只需检索电影条目，可将 URL 改为 `https://search.douban.com/movie/subject_search?search_text={{selection}}`。
