自动判断：文本含 `%` 时尝试 URL 解码，否则进行 URL 编码；解码失败时原样返回文本。使用 `encodeURIComponent` / `decodeURIComponent`，适用于链接参数值。仅处理选中文本，不访问网络。

- 语言：JavaScript（无需额外运行时）
- 建议输出方式：**直接替换**（也可用「复制」）
- 导入后在快捷方式的规则里选择动作 `URL 编解码`（内部引用为 `script-URL 编解码`）。
