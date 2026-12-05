# SPEC.md — 皮克Pixel 个人品牌网站（vnipanda.xyz）实现规范

## 1. 项目目标

- 整合皮克Pixel 的 AI 短片、小游戏、工具与开源项目。
- 首页展示真实创作成绩，作品馆为每件作品提供可分享的独立详情页。
- 在同一个站内试玩室提供《全搅进去》《全挤上去》《全串起来》等小游戏。
- 完整保留 31 篇历史 Hexo 文章和原始永久链接。

## 2. 技术栈

- Astro 5 纯静态输出，站点地址为 `https://vnipanda.xyz`。
- Tailwind CSS v4 与 `DESIGN.md` 定义的 CSS 变量。暖纸日间和暗房夜间都使用系统字体栈。
- TypeScript 和 Astro Content Collections 管理 `src/content/blog/*.md`。
- `@astrojs/rss` 与 `@astrojs/sitemap`。Markdown 支持 GFM 表格、Shiki 代码高亮、标题锚点和阅读时长。

## 3. 路由与页面

1. **`/` 首页**
   - 顶栏提供作品、文章、在线试玩、关于和主题切换。
   - 首页首屏包含创作者简介、双样张和平台入口。抖音入口复制 `neo10084`，小红书与 GitHub 在新标签打开，RSS 进入站内订阅源。
   - 首屏下方用 `creatorStats` 渲染关键成绩数字栏，再提供两款游戏的试玩入口。
   - 精选目录展示六件作品，按全部、AI 短片、小游戏和工具与开源筛选。整卡进入详情，底部快捷按钮独立操作。
   - 最近在写显示最新八篇文章。页脚链接到 Nano Codin、Nano Gallery 与小游戏开源仓库。
2. **`/works/` 作品馆**
   - 展示全部六件作品，数量读取 `works.length`。小游戏统一收拢在「小红书解压小游戏合集」（`/works/mini-games/`）中，不再在作品馆里逐个拆开罗列；点进合集页后按 `src/data/games.ts` 动态列出所有已收录小游戏。
3. **`/works/[id]/` 作品详情**
   - `getStaticPaths` 根据 `works` 生成所有详情页。页内包含分类、标题、摘要、操作按钮、核心数据、项目介绍、原比例图集与相邻作品导航。
   - `type === "game"` 的小游戏合集页在核心数据下方直接展示已收录小游戏卡片网格，每张卡直达对应试玩室。旧地址 `/works/cream/` 与 `/works/phonecase/` 保留静态重定向至 `/works/mini-games/`。
4. **`/play/` 在线试玩**
   - 默认加载《全搅进去》。参数 `?game=quan-jiao-jin-qu`、`?game=quan-ji-shang-qu`、`?game=quan-chuan-qi-lai` 可分别直达指定游戏。
   - 同源 iframe 目标为 `/play/<id>/index.html?preview=1`。控制栏提供首页、作品馆、游戏切换、全屏与新窗口。
   - 切换游戏时同步更新 iframe、按钮选中态和新窗口链接，以 `history.replaceState` 更新地址。`public/play/` 下的游戏目录均按原样拷贝。
5. **`/blog/` 博客归档**
   - 31 篇文章按年份分组（2026 / 2025 / 2024），支持分类筛选及按标题、标签、摘要即时搜索。
6. **`/[...slug]/` 文章详情**
   - 每篇文章严格使用 `/${post.data.legacyPath}/`，即 `/:year/:month/:day/:legacySlug/`。保留路径中的空格、大小写和标点。
   - 包含发布日期、分类、标签、字数、预计阅读时间、680px 正文、桌面侧栏或顶部折叠目录以及相邻文章导航。文章内原有图片自适应正文宽度。
7. **`/about/` 关于皮克Pixel**
   - 提供个人简介、代表作品、工具栈与联系方式。抖音显示 @皮克Pixel · neo10084 并支持复制。小红书链接指向个人主页并显示小红书号 195877121。保留 GitHub、邮箱和微信二维码。
8. **`/rss.xml` 与 `/404.html`**
   - 提供 RSS 订阅源和同主题的 404 页面。

## 4. 数据与操作

`src/data/site.ts` 保存平台账号、项目外链及四项首页成绩。主布局委托处理 `button[data-copy]`。优先使用 Clipboard API，失败时用选中文本复制，必要时提供手动复制提示。按钮短暂显示复制成功反馈。

`src/data/works.ts` 保存分类、首页精选状态、作品图片、摘要和介绍。`statValue` 和 `statDetail` 用于列表，`metrics` 提供详情页的结构化数据。`links` 支持链接地址、复制值和主操作标记。两件游戏另有 `playUrl`，入口统一读取 `src/data/games.ts`。

| ID | 作品 | 核心成绩 | 首页精选 |
| --- | --- | --- | --- |
| `revive` | 复活者计划 RE:VIVE | 82 万播放 | 是 |
| `mini-games` | 小红书解压小游戏合集 | 7,800+ 人玩过（3 款） | 是 |
| `codin` | Nano Codin | v0.2.1 开源 | 是 |
| `absurd` | 现实荒诞短片 | 16.6 万播放 | 是 |
| `pipeline` | 全自动 AI 讲解视频生产线 | 4 集成片 | 是 |
| `gallery` | Nano Gallery | 20+ 模板上线 | 是 |

## 5. 构建与部署验收

- `npm run check` 执行 Astro 和 TypeScript 检查。`npm run verify` 构建到 `dist/` 并运行产物验收。
- 验收包括核心路由、七个作品详情页、全部 31 条历史文章永久链接、作品图片、站点图标和两款游戏的逐文件比对。同时检查首页、作品馆、关于页的废弃平台及作品入口。
- `scripts/deploy-aliyun.sh` 验证构建后打包上传，使用原子目录交换保留可回滚的备份。部署健康检查比对首页、博客归档、两款游戏的 `index.html` 与 `/works/phonecase/index.html`。沿用现有 Nginx 与证书配置，操作方式见 `README.md`。
