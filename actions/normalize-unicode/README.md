将选中文本规范化为 Unicode NFC 形式。

- 语言：JavaScript（无需额外运行时，客户端内置 Node.js / Deno 执行）
- 建议输出方式：**直接替换**（也可用「弹窗 + 复制」先预览）
- 仅处理选中文本，不访问网络。
- 导入后在规则中选择动作 `Unicode 规范化`（内部引用为 `script-Unicode 规范化`）。
