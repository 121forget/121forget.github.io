在默认浏览器中打开 Reverso Context 的英译中语境查询页。

- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码；支持单词及短语（如 `perfect storm`）。
- 默认语言对为 `english-chinese`，从真实语料中给出译法、词性分类与双语例句。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `Reverso Context`（内部引用为 `searcher-Reverso Context`）绑定到习惯的触发方式。
- 语言对切换：把路径中的 `english-chinese` 改为 `chinese-english` 可查中文表达的英译，或改为 `english-french`、`english-spanish` 等（站点支持 100+ 语言组合）。
- 部分复杂短语可能触发站点的人机验证，属 Reverso 的反爬机制，与动作配置无关。
