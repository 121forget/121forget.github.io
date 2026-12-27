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

## 线上发布（Cloudflare Pages 主站 + GitHub Pages 备用）

- **主站（Cloudflare Pages）**：`https://rustytext.pages.dev/`（项目名 `rustytext`，Direct Upload 模式）
- **备用站（GitHub Pages）**：`https://121forget.github.io/`（仓库 `121forget/121forget.github.io`，源码在 `main`，线上静态文件在 `gh-pages` 分支）

两个平台均完全免费。修改网站或 `actions/` 内容后，执行一条命令即可同时更新两个站点：

```bash
npm run publish
```

也可只更新其中一个：`npm run publish:cf`（仅 Cloudflare）或 `npm run publish:gh`（仅 GitHub Pages）。

注意：
- 首次使用前需完成 `npx wrangler login`（Cloudflare）和本机 git 的 GitHub 凭据登录。
- 脚本通过 `git push` / `wrangler pages deploy` 发布，构建时会重新拉取 `121forget/RustyText` 最新正式 Release 写入 `release.json`；也可以稍后手动执行 `npm run publish` 刷新下载链接。
- `scripts/deploy-pages.workflow.yml` 是备用的 GitHub Actions 自动部署模板（当前推送 token 未包含 `workflow` 权限，故未放在 `.github/workflows/` 下）。如日后在 GitHub 网页端把它移回 `.github/workflows/`，需将 Pages Source 改回 GitHub Actions，并停用对 `gh-pages` 分支的手动推送以免冲突。
