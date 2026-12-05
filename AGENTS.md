# AGENTS.md — vnipanda-site（皮克Pixel 个人品牌网站）

- 本仓库是 `vnipanda.xyz`（皮克Pixel）的独立 Astro 静态站点项目。
- 动手改 UI 前必须先读 [DESIGN.md](./DESIGN.md)，改架构/路由前先读 [SPEC.md](./SPEC.md)，写博客大纲或正文前必须先读 [WRITING.md](./WRITING.md)。
- 严禁破坏历史博客永久链接规则 `/:year/:month/:day/:legacySlug/`。
- `public/play/quan-jiao-jin-qu/`（《全搅进去》）、`public/play/quan-ji-shang-qu/`（《全挤上去》）与 `public/play/quan-chuan-qi-lai/`（《全串起来》）是同步打包的静态小游戏产物，禁止修改包内文件。
- 作品数据维护在 `src/data/works.ts`，小游戏统一收拢在 `/works/mini-games/` 合集页中，具体游戏清单维护在 `src/data/games.ts` 并共用 `/play/?game=<游戏 ID>` 试玩室。
- 博客文章统一采用独立文件夹结构 `src/content/blog/<slug>/index.md`，文章配图放在同目录并用相对路径 `![alt](./xxx.webp)` 引用；发文章前可运行 `npm run optimize-images` 压缩转 WebP。
- 常用命令：
  - `npm run dev`：本地开发预览
  - `npm run build`：生产构建到 `dist/`
  - `npm run verify`：构建并校验所有路由、历史文章链接、本地文章配图、作品图片与小游戏资产完整性
  - `npm run new-post -- "标题" [分类]`：快速创建新文章目录
  - `npm run optimize-images`：默认压缩文章配图并转 WebP
  - `npm run deploy`：本地一键校验并发布到线上
