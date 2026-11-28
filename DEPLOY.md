# DEPLOY.md — 皮克Pixel（vnipanda.xyz）部署与写作发布指南

本站点基于 **Astro 5 + Tailwind CSS v4** 构建，最终输出纯静态文件到 `dist/`，托管在阿里云服务器 `47.113.195.7` 的 `/www/wwwroot/hexo` 目录（由现有宝塔 Nginx + HTTPS 证书直接对外提供服务）。

---

## 一、全自动发布（推荐：写完推 GitHub 自动上线）

仓库已配置 GitHub Actions 工作流（[.github/workflows/deploy.yml](./.github/workflows/deploy.yml)）：

- 每次向 `main` 分支 **推送代码（`git push`）**，或在 GitHub 网页直接新建/编辑 `src/content/blog/*.md` 点击 Commit；
- GitHub Actions 会在约 1 分钟内自动完成 `npm ci` → `npm run check` → `npm run verify` → **原子发布到阿里云 `https://vnipanda.xyz/`**；
- 也可以在 GitHub 仓库的 **Actions → Deploy to Aliyun → Run workflow** 手动触发重部署。

> 依赖的唯一密钥：GitHub 仓库 `Settings → Secrets and variables → Actions` 中的 `ALIYUN_SSH_KEY`（存放阿里云服务器登录私钥内容，不会出现在任何日志或代码里）。

---

## 二、本地一键发布（不走 GitHub 时备用）

在仓库根目录 `/Users/xiongmac/code/vnipanda-site` 执行：

```bash
npm run deploy
```

等价于：

```bash
bash scripts/deploy.sh
```

脚本会自动串起三步：
1. **类型检查**：运行 `npm run check`（`astro check`）；
2. **构建与全量校验**：运行 `npm run verify`（`astro build` + `scripts/verify-build.mjs`，核对所有核心路由、全部历史文章链接、作品详情页、图片、Favicon、二维码与两款小游戏资产）；
3. **原子上线与公网自检**：调用 `scripts/deploy-aliyun.sh deploy` 将 `dist/` 打包上传到阿里云，保留线上 `.well-known` 和 `.user.ini`，用 Linux `renameat2(RENAME_EXCHANGE)` 瞬间交换目录，再通过 HTTPS 逐字节校验首页、归档、作品页与小游戏入口。任意校验失败会自动切回旧版，不会把线上搞挂。

> 若只想跳过 `astro check` 提速发布：`bash scripts/deploy.sh --skip-check`。

---

## 三、后续写新文章的标准流程

### 1. 在哪新建文章

直接在 `src/content/blog/` 目录下新建一个 `.md` 文件即可，例如：

```text
src/content/blog/2026-12-01-我的新文章.md
```

### 2. 必填的 Frontmatter 模板

每篇文章开头必须包含以下字段（由 [src/content.config.ts](./src/content.config.ts) 强校验）：

```markdown
---
title: "文章标题"
date: "2026-12-01T12:00:00+08:00"
legacySlug: "文章URL短名"
legacyPath: "2026/12/01/文章URL短名"
category: "AI 与工程"
description: "一句话摘要，用于博客列表搜索与页面 SEO"
tags:
  - "AI"
  - "复盘"
---
正文直接写标准 Markdown，支持 GFM 表格、代码块语法高亮与图片。
```

- `legacyPath` 决定文章的最终访问 URL：`https://vnipanda.xyz/<legacyPath>/`。**历史已发布文章切勿修改 `legacyPath`**，以免外部链接 404。
- 常用分类参考：`AI 与工程`、`随笔`、`Android`、`C++`、`工具`。
- 文章里要放本地图片时，把图片放到 `public/images/blog/`，正文用 `![说明](/images/blog/xxx.jpg)` 引用即可。

### 3. 本地预览 → 提交推送自动上线

```bash
# 1. 本地预览检查排版与目录（浏览器打开 http://127.0.0.1:4321）
npm run dev

# 2. 推送到 main，GitHub Actions 自动校验并发布到 https://vnipanda.xyz/
git add -A
git commit -m "post: 新增《文章标题》"
git push origin main
```

---

## 四、日常内容维护位置速查

| 想改什么 | 修改文件 |
| --- | --- |
| 首页 4 项成就数字、平台链接、二维码名片、页脚与备案号 | `src/data/site.ts` |
| 作品列表、顺序、封面图、核心数据、介绍与亮点 | `src/data/works.ts`（图片放 `public/images/works/`） |
| 博客文章（新增/修改） | `src/content/blog/*.md` |
| 两款在线试玩小游戏包 | `public/play/quan-jiao-jin-qu/`、`public/play/quan-ji-shang-qu/` |
| 全局视觉样式与排版 | `src/styles/global.css`（改前先看 `DESIGN.md`） |

> 注意：`scripts/verify-build.mjs` 里对 7 件作品 ID 顺序有显式校验，如果增删或调换 `src/data/works.ts` 中的作品顺序，记得同步更新 `scripts/verify-build.mjs` 中的 `workIds` 数组。

---

## 五、SSH 密钥与服务器配置

- **目标服务器**：`root@47.113.195.7`
- **线上站点目录**：`/www/wwwroot/hexo`
- **默认私钥路径**：`scripts/deploy.sh` 默认读取本机 `/Users/xiongmac/Downloads/xiongMac.pem`（与 `aliyun-ops` 运维配置一致）。
- **换电脑或换密钥路径时**，用环境变量临时指定即可：

```bash
SSH_KEY=/你的私钥路径/xiongMac.pem npm run deploy
```

> 切勿把 `.pem` 私钥提交到 Git 仓库。

---

## 六、回滚到上一版本

每次部署成功后，终端最后一行都会打印上一版本的服务器备份路径，例如：

```text
切换成功，上一版备份：/www/wwwroot/.hexo-release.i2WyGClc
```

如果上线后发现问题，只需把该备份路径传给 `rollback` 即可毫秒级原子切回：

```bash
bash scripts/deploy.sh rollback /www/wwwroot/.hexo-release.i2WyGClc
```

如需查看服务器上保留的历史备份目录，可执行：

```bash
ssh -i /Users/xiongmac/Downloads/xiongMac.pem root@47.113.195.7 'ls -dt /www/wwwroot/.hexo-release.*'
```

---

## 七、常见问题排查

1. **`Permission denied (publickey)`**：检查 `/Users/xiongmac/Downloads/xiongMac.pem` 是否存在且权限为 `400`（可执行 `chmod 400 /Users/xiongmac/Downloads/xiongMac.pem`），或通过 `SSH_KEY=...` 显式传入正确私钥。
2. **新写文章后 `npm run verify` 报错**：
   - 检查文章顶部 frontmatter 是否缺少必填字段，`date` 必须带时区偏移（例如 `2026-12-01T12:00:00+08:00`）；
   - `legacyPath` 必须满足 `YYYY/MM/DD/短名` 格式且不能与已有文章重复。
3. **部署时看到 `tar: Ignoring unknown extended header keyword 'LIBARCHIVE.xattr...'`**：这是 macOS 打包附加属性在 Linux `tar` 解压时的无害提示，不影响线上文件，看到末尾 `切换成功` 即表示部署正常。
4. **打开 `https://vnipanda.xyz/` 看到旧图标或旧样式**：浏览器强缓存导致，按 `Cmd + Shift + R` 硬刷新一次即可。
