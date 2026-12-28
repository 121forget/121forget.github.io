在默认浏览器中打开高德地图 PC 网页版地点搜索结果。

- 占位符：`{{selection}}` 会被替换为选中文本，并由 RustyText 自动进行 URL 编码，中文地点名可直接划选使用。
- 如需指定浏览器，可在导入后编辑该搜索项的 `browser` 字段（如 `chrome`、`edge`）。
- 导入后在「全局快捷键 / 规则」中把动作 `高德地图`（内部引用为 `searcher-高德地图`）绑定到习惯的触发方式。
- 提示：搜索同名较多的地点时，建议在选中文本中带上城市名；若需固定城市，可将 URL 改为 `https://ditu.amap.com/search?query={{selection}}&city=610000`（示例为西安的行政区划代码）。
- 依据：高德官方 URI 入口 `https://uri.amap.com/search?keyword=...` 会跳转至本动作使用的 `ditu.amap.com/search?query=...`。
