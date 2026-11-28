# DEPLOY.md — 皮克Pixel（vnipanda.xyz）部署与写作发布指南

本站点基于 **Astro 5 + Tailwind CSS v4** 构建，最终输出纯静态文件到 `dist/`，托管在自有云服务器的 Nginx 静态站点目录（沿用现有 Nginx 与 HTTPS 证书配置）。所有服务器地址、目录和私钥路径均通过 **GitHub Secrets** 或本地忽略文件 `.env.deploy.local` 注入，不写入代码仓库。

---

## 一、全自动发布（推荐：写完推 GitHub 自动上线）

仓库已配置 GitHub Actions 工作流（[.github/workflows/deploy.yml](./.github/workflows/deploy.yml)）：

- 每次向 `main` 分支 **推送代码（`git push`）**，或在 GitHub 网页直接新建/编辑 `src/content/blog/*.md` 点击 Commit；
- GitHub Actions 会在约 1–2 分钟内自动完成 `npm ci` → `npm run check` → `npm run verify` → **原子发布到 `https://vnipanda.xyz/`**；
- 也可以在 GitHub 仓库的 **Actions → Deploy to Aliyun → Run workflow** 手动触发重部署。

### 需要在 GitHub 仓库配置的 Secrets

在仓库 `Settings → Secrets and variables → Actions` 配置以下加密变量：

| Secret 名称 | 说明 |
| --- | --- |
| `ALIYUN_SSH_KEY` | 服务器登录私钥完整内容（PEM 格式） |
| `DEPLOY_HOST` | 目标服务器 IP 或主机名 |
| `DEPLOY_WEBROOT` | 线上静态站点根目录的绝对路径 |
| `DEPLOY_USER` | SSH 登录用户名（可选，默认 `root`） |

---

## 二、本地一键发布（不走 GitHub 时备用）

### 1. 首次本地配置

复制模板文件并填入你的真实服务器信息（`.env.deploy.local` 已被 `.gitignore` 忽略，不会提交到 Git）：

```bash
cp .env.deploy.example .env.deploy.local
chmod 600 .env.deploy.local
```

### 2. 一键发布命令

在仓库根目录执行：

```bash
npm run deploy
```

等价于 `bash scripts/deploy.sh`。脚本会自动执行三步：
1. **类型检查**：`npm run check`（`astro check`）；
2. **构建与全量校验**：`npm run verify`（`astro build` + `scripts/verify-build.mjs`，核对所有核心路由、全部历史文章链接、作品详情页、图片、Favicon、二维码与两款小游戏资产）；
3. **增量同步与原子上线**：调用 `scripts/deploy-aliyun.sh deploy`，优先使用 `rsync --checksum --link-dest` 仅增量传输变更文件（未改动的图片与游戏资产在同分区直接硬链接复用，不重复上传也不多占磁盘；若缺少 `rsync` 则自动回退 `tar`），保留线上 `.well-known` 和 `.user.ini`，通过 Linux `renameat2(RENAME_EXCHANGE)` 瞬间交换目录，再通过 HTTPS 逐字节校验首页、归档、作品页与小游戏入口。任一校验失败会自动换回旧版。

> 跳过类型检查提速发布：`bash scripts/deploy.sh --skip-check`。
> 临时覆盖环境变量：`DEPLOY_HOST=<host> DEPLOY_WEBROOT=<webroot> SSH_KEY=<key.pem> npm run deploy`。

---

## 三、后续写新文章与配图的标准流程（方案 1）

全站所有文章统一采用 **「每篇文章一个独立文件夹 + 同目录相对路径放图」** 规范：

```text
src/content/blog/2026-12-01-文章标题/
├── index.md
├── cover.webp
└── demo.webp
```

### 1. 一键新建文章目录

```bash
npm run new-post -- "文章标题" "AI 与工程"
```

脚本会自动创建 `src/content/blog/YYYY-MM-DD-文章标题/index.md` 并生成完整 frontmatter（带 `+08:00` 时间、`legacySlug` 和 `legacyPath`）。

- `legacyPath` 决定文章最终 URL：`https://vnipanda.xyz/<legacyPath>/`。**历史已发布文章切勿修改 `legacyPath`**，以免外部链接 404。
- 常用分类参考：`AI 与工程`、`随笔`、`Android`、`C++`、`工具`。

### 2. 文章配图与一键压缩

写作时把截图直接放进当前文章文件夹（在 VS Code / Typora / Obsidian 里可直接粘贴预览），正文用标准 Markdown 相对路径引用：

```markdown
![架构示意图](./demo.png)
```

> 请使用标准 Markdown 图片语法 `![说明](./xxx.png)`，避免手写原始 HTML `<img src="./...">`，确保 Astro 完整接管打包与优化。

发布前运行默认图片压缩脚本：

```bash
# 压缩所有文章配图：自动限制最长边 1600px、转为 WebP（quality 82），并自动同步改写同目录 index.md 里的引用
npm run optimize-images

# 仅压缩刚写的那一篇
npm run optimize-images -- src/content/blog/2026-12-01-文章标题

# 若要压缩 public/images/works/ 下的作品封面且保留原扩展名：
npm run optimize-images -- --in-place public/images/works
```

（`.gif` 动图与 `.svg` 矢量图会被自动跳过原样保留；构建时 Astro 还会自动补充图片尺寸并生成带 hash 的强缓存产物，直接走自有服务器秒开，永不依赖海外图床。）

### 3. 本地预览 → 提交推送自动上线

```bash
# 1. 本地预览检查排版与配图（浏览器打开 http://127.0.0.1:4321）
npm run dev

# 2. 压缩新文章图片并校验构建
npm run optimize-images
npm run verify

# 3. 推送到 main，GitHub Actions 自动校验并发布到 https://vnipanda.xyz/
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

> 注意：`scripts/verify-build.mjs` 对 7 件作品 ID 顺序有显式校验，如增删或调换 `src/data/works.ts` 中的作品顺序，记得同步更新 `scripts/verify-build.mjs` 的 `workIds` 数组。

---

## 五、回滚到上一版本

每次部署成功后，终端（或 GitHub Actions 日志）最后一行都会打印上一版本的服务器备份路径，例如：

```text
切换成功，上一版备份：<webroot-parent>/.site-release.XXXXXXXX
```

如需回滚，把该完整路径传给 `rollback` 即可毫秒级原子切回：

```bash
bash scripts/deploy.sh rollback <服务器输出的完整备份目录路径>
```

---

## 六、常见问题排查

1. **`Permission denied (publickey)`**：检查私钥文件权限是否为 `400` / `600`，或确认 `.env.deploy.local` 与 GitHub Secret `ALIYUN_SSH_KEY` 内容正确。
2. **新写文章后 `npm run verify` 报错**：
   - 检查文章顶部 frontmatter 是否缺少必填字段，`date` 必须带时区偏移（例如 `2026-12-01T12:00:00+08:00`）；
   - `legacyPath` 必须满足 `YYYY/MM/DD/短名` 格式且不能与已有文章重复。
3. **部署时看到 `tar: Ignoring unknown extended header keyword 'LIBARCHIVE.xattr...'`**：这是 macOS 打包附加属性在 Linux `tar` 解压时的无害提示，看到末尾 `切换成功` 即表示部署正常。
4. **打开 `https://vnipanda.xyz/` 看到旧图标或旧样式**：浏览器强缓存导致，按 `Cmd + Shift + R` 硬刷新即可。
