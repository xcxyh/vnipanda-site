# SPEC.md — 皮克Pixel 个人品牌网站（vnipanda.xyz）实现规范

## 1. 项目目标

打造 `vnipanda.xyz` 的全新个人品牌总入口，整合：
1. **个人品牌名片**（突出 `皮克Pixel` · 跨界工程师 / AI 短片创作者 / 独立小游戏玩家）；
2. **作品目录与预览**（AI 短片、小游戏、AI 工具与开源项目，支持弹窗预览 + 外链直达）；
3. **站内在线试玩**（直接内嵌已打包的 `Chroma Vortex` 湿颜料调色网页小游戏）；
4. **博客系统**（完整迁入全部 31 篇历史 Hexo 文章，严格保持原永久链接不 404）。

## 2. 技术栈

- **Astro 5**（纯静态输出 `output: 'static'`，`site: 'https://vnipanda.xyz'`）
- **Tailwind CSS**（通过 `@tailwindcss/vite` 或 `@astrojs/tailwind` 集成，结合 `DESIGN.md` 中的 CSS Variables）
- **TypeScript** + **Astro Content Collections**（`src/content/blog/*.md`，已迁入 31 篇文章）
- **`@astrojs/rss`** + **`@astrojs/sitemap`**
- Markdown 渲染支持 GFM 表格、代码块语法高亮（Shiki 双主题或清晰暖纸/暗房适配）、标题锚点、阅读时长估算。

## 3. 路由与页面清单

1. **`/`（首页）**
   - 顶栏：`皮克Pixel` + `vnipanda.xyz`｜导航：`作品`、`文章`、`试玩`、`关于` + 暖纸/暗房切换
   - Editorial Hero：编号元信息、衬线主标语、简短口语化自我介绍、外部平台入口（抖音 `@皮克Pixel · neo10084`、小红书 `@皮克Pixel`、GitHub `@xcxyh`、RSS）、`NOW` 近期动态条
   - **01 / 精选作品目录**：支持分类筛选（`全部` / `AI 短片` / `小游戏` / `工具 & 开源`），点击卡片打开「作品预览弹窗」；其中 `Chroma Vortex` 可直接点「在线试玩」进入 `/play/`
   - **02 / 最近在写**：展示最近 8 篇文章的瑞士目录行 + `查看全部文章 →`
   - 极简页脚：版权 + 子站直达（`nano-codin.vnipanda.xyz`、`nano-gallery.vnipanda.xyz`、`fangdai-tracker.vnipanda.xyz`）

2. **`/works/`（完整作品馆）**
   - 展示全部 8 个精选作品（含更丰富的分类筛选、多图预览弹窗、战绩指标与直达按钮）
   - 顶部提供 `Chroma Vortex` 在线试玩快捷入口条

3. **`/play/`（在线试玩页）**
   - 顶部紧凑编辑部控制栏（返回首页 / 返回作品馆 / 切换全屏 / 新标签页打开 `/play/chroma-vortex/index.html`）
   - 主体全高度 `iframe` 加载同源静态游戏 `/play/chroma-vortex/index.html`（已复制到 `public/play/chroma-vortex/`）
   - 兼容桌面和移动端触控，零外部依赖

4. **`/blog/`（博客总归档）**
   - 展示全部 31 篇文章，按年份分组（2026 / 2025 / 2024）
   - 支持**分类筛选** + **客户端即时搜索**（按标题、标签、摘要过滤）

5. **`/[...slug]/`（文章详情页 — 严格兼容旧 Hexo URL）**
   - 每篇文章的路由必须严格生成为 `/${post.data.legacyPath}/`，即 `/:year/:month/:day/:legacySlug/`（例如 `/2026/08/08/AI-的蛮荒时代结束了，我们该开始算账了/`）
   - 包含：返回博客链接、发布日期、分类、标签、字数/预计阅读时间、舒适 680px 正文排版、桌面侧边或顶部可折叠目录（TOC）、上一篇 / 下一篇导航
   - 文章中已有的图片（`https://raw.githubusercontent.com/...`、jsDelivr、以及 HTML `<img>` 标签）必须正常渲染、自适应不撑破容器

6. **`/about/`（关于皮克Pixel）**
   - 个人简介（工程师 + AI 短片导演 + 独立小游戏玩家）、代表作速览、常用工具栈
   - 联系方式：GitHub (`https://github.com/xcxyh`)、邮箱 (`window3cc@qq.com`)、抖音号 (`neo10084` / 皮克Pixel)、小红书 (`皮克Pixel`)、微信 (`xc136290681` + `/img/WeChat.jpg` 二维码，默认可展开或清晰展示)

7. **`/rss.xml`** 与 **`/404.html`**
   - 完整可用的 RSS 订阅源与风格一致的 404 页面

## 4. 真实作品数据（`src/data/works.ts`）

所有图片均已准备在 `public/images/works/` 下（使用优化后的实际文件）：
1. **《复活者计划》RE:VIVE**（`video`，featured）
   - 封面：`/images/works/revive-ep02.jpg`（附预览图 `/images/works/revive-main.jpg`）
   - 标签：`11集 · 82万播`
   - 简介：人类灭绝 243 年后，建立完美世界的 AI 尝试复活一名人类，却因那点不可预测性集体陷入恐慌。第 2 集《Codex、Grok、Claude 宕机了》单集破 67 万播放、9,649 分享。
   - 指标：`合集播放 82万` / `单集最高 67万` / `累计吸粉 1,506`
   - 外链：抖音搜「皮克Pixel」或抖音号 `neo10084`（可提供一键复制抖音号按钮 + 打开抖音网页搜索直达）
2. **《全搅进去》0 卡电子甜品**（`game`，featured）
   - 封面：`/images/works/quanjiaojinqu-01.jpg`（附 4 张图文预览 `01–04`）
   - 标签：`72关 · 1.1 MB`
   - 简介：挂在小红书笔记左下角不用下载直接玩的搅奶油解压小游戏。喂真实奶油照片调拉丝、6 种小料独立物理手感、代码实时合成原创 BGM《糖勺跳跳》将整包压到 1.1 MB，已听劝迭代至 V1.1.3。
   - 指标：`整包体积 1.1 MB` / `闯关模式 72 关` / `当前版本 V1.1.3`
   - 动作：小红书搜「皮克Pixel / 全搅进去」体验 + 试玩同源开源版 `/play/`
3. **Chroma Vortex 湿颜料调色**（`game`，featured）
   - 封面：`/images/works/chroma-vortex.webp`
   - 标签：`在线可玩 · 开源`
   - 简介：《全搅进去》的开源湿颜料工程版。基于 RYB 物理混合模型、Three.js 表面渲染与 Canvas 2D 回退，含 12 个调色关卡、色卡收藏与油彩画室。
   - 指标：`调色关卡 12 关` / `渲染引擎 WebGL` / `开源协议 MIT`
   - 动作：主按钮 **「在线直接试玩 →」**（`/play/`），次按钮 GitHub (`https://github.com/xcxyh/chroma-vortex`)
4. **Nano Codin**（`tool`，featured）
   - 封面：干净精致的内置 SVG / 终端视觉卡片或实图，标签：`v0.2.1 · 开源`
   - 简介：拆掉复杂图编排、回归一个极简 async loop 的 TypeScript Coding-Agent Harness 与终端 CLI，支持 8 个编码工具、命令审批和 append-only JSONL 崩溃容错日志。
   - 指标：`最新版本 v0.2.1` / `核心循环 1 Loop` / `会话存储 JSONL`
   - 动作：直达官网 `https://nano-codin.vnipanda.xyz/` + GitHub `https://github.com/xcxyh/nanoCodin` + 关联文章 `/2026/03/22/我做了一个自己的-Coding-Agent-CLI：nano-codin/`
5. **《现实荒诞短片》合集**（`video`，featured）
   - 封面：`/images/works/first-profit.jpg`（附预览 `/images/works/mirror-mister.jpg`、`/images/works/lost-sync.jpg`）
   - 标签：`8部 · 16.6万播`
   - 简介：专拍当代职场与 AI 荒诞日常的黑色幽默短片：《先挣谁的钱》（11.6 万播、2,385 分享）、《飞行汽车过路费》（完播 34.2%）、《镜子里的我还在度假》《时间移动》《2036 自带 200 个 Agent 找工作》。
   - 指标：`合集播放 16.6万` / `代表作 11.6万` / `最高完播 34.2%`
6. **全自动 AI 讲解视频生产线**（`tool`，featured）
   - 封面：`/images/works/xhs-ai-share.jpg`
   - 标签：`Remotion · MLX`
   - 简介：基于 Codex + Remotion 的竖屏「深色手绘无限画布」视频生成器 + Apple 芯片本机 IndexTTS 2.5 MLX 音色工作室。只写 `topic.md`，自动完成写稿、分镜 JSON、配音、渲染和抽帧自检，已稳定产出 4 集 AI 创作分享。
   - 指标：`已出成片 4 集` / `本地配音 IndexTTS` / `交付规格 1080×1920`
7. **Nano Gallery**（`tool`，non-featured on home, visible on `/works/`）
   - 简介：基于 Next.js + 自托管 PostgreSQL/存储的 AI 生图模板画廊，已从云端 Supabase 完整迁回阿里云自有服务器稳定运行。
   - 动作：直达 `https://nano-gallery.vnipanda.xyz/` + GitHub `https://github.com/xcxyh/nano-gallery`
8. **房贷与家庭财务账本**（`tool`，non-featured on home, visible on `/works/`）
   - 封面：`/images/works/fangdai-cover.jpg`
   - 简介：带像素风视觉与提前还贷测算的个人房贷与家庭财务追踪工具，自托管部署于阿里云。
   - 动作：直达 `https://fangdai-tracker.vnipanda.xyz/` + GitHub `https://github.com/xcxyh/fangdai-tracker`

## 5. 部署与验收标准

1. `npm run build` 零错误通过，输出纯静态 `dist/`。
2. 编写一个验收脚本 `scripts/verify-build.mjs`，自动验证：
   - `dist/index.html`、`dist/works/index.html`、`dist/play/index.html`、`dist/blog/index.html`、`dist/about/index.html`、`dist/rss.xml`、`dist/404.html` 均存在；
   - `dist/play/chroma-vortex/index.html` 及其核心 JS/CSS/assets 存在；
   - 全部 31 篇历史 Hexo 文章都在 `dist/:year/:month/:day/:legacySlug/index.html` 生成，一条不少！
   - `works.ts` 引用的所有本地 `/images/works/...` 文件在 `dist/` 中都真实存在。
3. 提供一键部署脚本 `scripts/deploy-aliyun.sh`（只读构建产物打包上传 + 阿里云原子目录替换 + 备份保留回滚 + Nginx 不改动证书 + 线上健康校验），并保留清晰的 `README.md`。
