计算选中路径对应文件的 SHA-256 哈希值。

- 语言：PowerShell（需本机安装 PowerShell）
- 建议输出方式：**弹窗** 或 **弹窗 + 复制**（便于查看解析结果）
- 平台：仅限 Windows：通过 PowerShell `Get-FileHash` 计算文件 SHA-256，选中内容须为已存在的文件路径。
- 导入后在规则中选择动作 `文件 SHA-256`（内部引用为 `script-文件 SHA-256`）。
