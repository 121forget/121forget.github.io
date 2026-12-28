在默认浏览器中打开 Spotify 网页版搜索结果页，可检索歌曲、艺人、专辑与歌单。

- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码后拼入搜索路径。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `Spotify`（内部引用为 `searcher-Spotify`）绑定到习惯的触发方式。
- 提示：需可正常访问 `open.spotify.com` 的网络环境；完整播放与收藏可能需要登录账号。
