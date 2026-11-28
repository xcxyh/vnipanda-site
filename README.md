# 皮克Pixel · vnipanda.xyz

Astro 5 + Tailwind CSS v4 构建的静态个人站。首页收录六件精选作品，作品馆展示全部八件；博客保留 31 篇 Hexo 文章的原始永久链接。

## 本地使用

使用现有依赖运行 `npm run dev`。运行 `npm run check && npm run verify` 完成类型检查、生产构建与产物校验。`npm run preview` 可预览 `dist/`。

- 作品、封面、指标和外链在 `src/data/works.ts`，平台信息在 `src/data/site.ts`。
- 文章位于 `src/content/blog/*.md`。详情页使用 frontmatter 中的 `legacyPath`，请保留历史路径中的空格、大小写和标点。
- 试玩页直接嵌入 `public/play/chroma-vortex/index.html`。验收脚本逐文件比对整个游戏包。
- 视觉和路由规范分别见 `DESIGN.md` 与 `SPEC.md`。

## 阿里云发布

完成本地构建验收后，运行 `bash scripts/deploy-aliyun.sh`。目标是 `root@47.113.195.7:/www/wwwroot/hexo`。默认使用 SSH agent 或 SSH 配置，可通过 `SSH_KEY` 环境变量指定密钥路径。

脚本重新检查现有 dist，将其上传至同一文件系统下的独立目录，保留现站的 .well-known 和 .user.ini。在服务器上用 flock 串行切换，使用 Linux renameat2(RENAME_EXCHANGE) 原子交换新旧目录。目标环境需要现有普通站点目录、Python 3、支持 renameat2 的 glibc 和文件系统，以及 curl、cmp、flock。

切换后通过现有 HTTPS 虚拟主机核对首页、归档和游戏入口的响应内容。检查失败会自动切回。成功时打印上一版备份目录，可执行 `bash scripts/deploy-aliyun.sh rollback /www/wwwroot/.hexo-release.XXXXXXXX`，将示例路径替换成实际输出。历史备份保留在服务器上。发布沿用现有 Nginx 与证书配置。
