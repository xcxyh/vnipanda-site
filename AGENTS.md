# AGENTS.md — vnipanda-site（皮克Pixel 个人品牌网站）

- 本仓库是 `vnipanda.xyz`（皮克Pixel）的独立 Astro 静态站点项目。
- 动手改 UI 前必须先读 [DESIGN.md](./DESIGN.md)，改架构/路由前先读 [SPEC.md](./SPEC.md)。
- 严禁破坏历史博客永久链接规则 `/:year/:month/:day/:legacySlug/`。
- `public/play/chroma-vortex/` 为同步打包的静态小游戏产物，不要随意修改其内部逻辑。
- 常用命令：
  - `npm run dev`：本地开发预览
  - `npm run build`：生产构建到 `dist/`
  - `npm run verify`：构建并校验所有路由、历史文章链接、作品图片与小游戏资产完整性
