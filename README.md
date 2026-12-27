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

更详细的投稿说明见网站「指南」页（`docs/guide.md`）。

## 发布到 GitHub Pages（当前方式）

线上地址：`https://121forget.github.io/`

本仓库通过 `gh-pages` 分支托管静态文件（公开仓库免费，无需额外权限）。修改内容后执行：

```bash
npm run publish
```

该命令会自动更新动作目录、拉取 GitHub 最新 Release 安装包信息、构建并以 `/` 为根路径推送到 `gh-pages` 分支。

`scripts/deploy-pages.workflow.yml` 是备用的 GitHub Actions 自动部署配置；当前推送 token 未包含 `workflow` 权限，故未放在 `.github/workflows/` 下。如日后需要云端定时刷新安装包信息，可在 GitHub 网页端将其移回 `.github/workflows/` 并把 Pages Source 改为 GitHub Actions。
