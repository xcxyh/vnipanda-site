# 皮克Pixel · vnipanda.xyz

Astro 5 + Tailwind CSS v4 构建的静态个人站。首页展示创作成绩与六件精选作品。作品馆收录七件作品，每件作品都有独立详情页。博客保留 31 篇 Hexo 文章的原始永久链接。

## 本地使用

使用现有依赖运行 `npm run dev`。运行 `ASTRO_TELEMETRY_DISABLED=1 npm run check && ASTRO_TELEMETRY_DISABLED=1 npm run verify` 完成类型检查、生产构建与产物校验。`npm run preview` 可预览 `dist/`。

- 在 `src/data/works.ts` 维护作品、封面、指标及操作入口。独立页为 `/works/[id]/`。平台账号与首页总成绩维护在 `src/data/site.ts`。
- 文章统一存放在 `src/content/blog/<slug>/index.md`，配图放在文章同目录并使用 `./xxx.webp` 相对路径引用（可用 `npm run new-post -- "标题"` 建文、`npm run optimize-images` 默认压缩转 WebP）。详情页使用 frontmatter 中的 `legacyPath`，请保留历史路径中的空格、大小写和标点。
- `/play/` 默认打开《全搅进去》。用 `?game=quan-jiao-jin-qu` 或 `?game=quan-ji-shang-qu` 直达指定游戏。试玩页带 `preview=1` 加载 `public/play/` 下对应游戏的 `index.html`。两个游戏目录按原样复制，验收脚本逐文件比对。
- 视觉和路由规范分别见 `DESIGN.md` 与 `SPEC.md`。

## 线上发布

支持 **GitHub Actions 推送 `main` 全自动发布** 与 **本地 `npm run deploy` 一键发布**，完整说明见 [DEPLOY.md](./DEPLOY.md)。

发布脚本通过环境变量或本地未入库的 `.env.deploy.local`（模板见 `.env.deploy.example`）读取目标服务器、站点根目录和 SSH 私钥，重新校验现有 `dist/` 后上传至同分区临时目录，保留 `.well-known` 与 `.user.ini`，使用 Linux `renameat2(RENAME_EXCHANGE)` 原子交换目录并通过 HTTPS 核对首页、博客归档、两款游戏入口和《全挤上去》作品详情页。校验失败自动切回，历史备份保留在服务器上，可用 `bash scripts/deploy.sh rollback <备份目录>` 回滚。
