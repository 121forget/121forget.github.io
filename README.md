# RustyText 动作库网站

RustyText 社区动作脚本的下载与分享站。纯静态站点（VitePress），零服务器、零域名也能免费部署在 Cloudflare Pages 或 GitHub Pages 上。

## 页面

- `/` 下载：RustyText 应用下载（自动读取 GitHub 最新 Release 版本、安装包大小与直链）、特性与安装说明
- `/actions` 动作库：「脚本 / 网站」分类、搜索与标签筛选、「打开应用安装」唤起协议安装或「预览下载」查看/下载/复制 JSON
- `/guide` 指南：RustyText 完整使用指南（含导入导出、动作库使用与投稿、免费部署说明）

## 本地运行

```bash
npm install
npm run dev
```

## 发布一个动作

在 `actions/<slug>/` 下新增 `meta.json` 和 `config.json`（可选 `README.md`），然后执行：

```bash
npm run build:catalog
```

脚本会校验格式、拦截意外写入的 API 密钥，并生成 `docs/public/catalog.json` 和 `docs/public/packages/<slug>.json`。

更详细的投稿与免费部署说明见网站「指南」页（`docs/guide.md`）。
