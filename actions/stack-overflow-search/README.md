在默认浏览器中打开 Stack Overflow 搜索结果页。

- 输出方式：**跟随动作**（调用系统默认浏览器打开目标网页，不替换选中文本、不写入剪贴板）。
- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码，中文与空格可直接划选使用。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `Stack Overflow 搜索`（内部引用为 `searcher-Stack Overflow 搜索`）绑定到习惯的触发方式。
- 说明：首次打开或网络异常时可能出现 Cloudflare 人机验证页，按页面提示完成验证即可看到结果。
- 说明：Stack Overflow 为境外站点，需网络可正常访问。
