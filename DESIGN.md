# DESIGN.md — 皮克Pixel（vnipanda.xyz）设计规范

> 风格定位：**暖纸编辑部 × 创作者目录（Warm Paper Editorial × Creator Directory）**  
> 默认模式：**暖纸日间（Warm Paper）**，支持一键切换 **暗房夜间（Darkroom）**。

## 1. 视觉气质与核心原则

- **克制、耐看、作品说话**：不是霓虹赛博 AI 卖课模板，也不是干瘪的纯文字博客。整体像一本独立创作者的精装作品目录与随笔集。
- **留白与边界感**：少用厚重阴影和花哨渐变；用 1px 极细分割线（Hairline）、精准的间距节奏和高质量真实作品封面来建立层次。
- **混排秩序**：大标题用有温度的中文衬线字体，正文用干净易读的无衬线字体，日期、编号、播放量、版本号等元数据统一用等宽字体 + `tabular-nums`。
- **绝对禁忌（Anti-Patterns）**：
  - 禁止紫蓝霓虹渐变、发光外阴影、浮夸玻璃拟态、花哨粒子背景；
  - 禁止满屏 Emoji 堆砌或营销感强的大号彩色胶囊按钮；
  - 禁止把首屏做成全屏无意义大图 Banner。

## 2. 配色系统（CSS Variables）

### 暖纸日间（默认 `:root`）
| 语义 Token | 色值 | 用途 |
| --- | --- | --- |
| `--bg` | `#F8F5EE` | 主页面背景（暖米白纸感，低眩光） |
| `--surface` | `#FCFBF7` | 卡片、引用块、状态栏底色 |
| `--surface-alt` | `#F1ECE1` | 代码块底色、次级胶囊、弹窗顶栏 |
| `--ink` | `#1B1917` | 主标题、正文主色（温润炭黑，不用纯 `#000`） |
| `--ink-secondary` | `#57524A` | 副标题、摘要、导航项 |
| `--ink-muted` | `#888175` | 日期、编号、字数、版权页脚 |
| `--line` | `#E3DCCE` | 1px 常规分割线与卡片描边 |
| `--line-strong` | `#C9BFA9` | Hover 态卡片边框与激活分隔 |
| `--accent` | `#B84A27` | 唯一强调色（朱砂红：链接 hover、状态点、关键标签） |
| `--accent-soft` | `rgba(184, 74, 39, 0.09)` | 标签轻底色 |

### 暗房夜间（`html.dark`）
| 语义 Token | 色值 | 用途 |
| --- | --- | --- |
| `--bg` | `#141311` | 暗房暖黑底色 |
| `--surface` | `#1B1916` | 卡片与引用块底色 |
| `--surface-alt` | `#22201C` | 代码块与次级区域 |
| `--ink` | `#EDE8DE` | 暖白主文字 |
| `--ink-secondary` | `#AEA698` | 次级说明 |
| `--ink-muted` | `#7C756A` | 元数据 |
| `--line` | `#2C2924` | 暗色分割线 |
| `--line-strong` | `#433E36` | Hover 边框 |
| `--accent` | `#E07A52` | 暖琥珀朱砂强调色 |
| `--accent-soft` | `rgba(224, 122, 82, 0.14)` | 暗色轻标签底色 |

## 3. 字体与排版层级

零外部字体 CDN 阻断（保证国内阿里云打开毫秒级渲染，且 macOS/Windows/iOS 均美观）：

- **衬线标题 `--font-serif`**：`"Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", Georgia, "Times New Roman", serif`
- **无衬线正文 `--font-sans`**：`-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", sans-serif`
- **等宽元数据/代码 `--font-mono`**：`"SF Mono", "JetBrains Mono", ui-monospace, Menlo, Monaco, Consolas, monospace`

排版规格：
- 首页主标题：`clamp(2rem, 4vw, 2.65rem)`，行高 `1.26`，`font-serif`，字重 `700`。
- 区块标题：`1.35rem–1.5rem`，搭配上方等宽小标（如 `01 / SELECTED WORKS`）。
- 博客正文：行宽严格收敛在 `max-w-[680px]`，字号 `16px`，行高 `1.88`，段间距 `1.25em`；引用块左竖线 `2px solid var(--accent)` 配 `--surface` 底色；表格与代码块支持横向平滑滚动。

## 4. 布局与网格

- 站点主容器：`max-w-[960px] mx-auto px-5 sm:px-8`（编辑部紧凑中栏，兼顾作品网格与文章列表呼吸感）。
- 导航栏：极简单行顶栏，左侧突出 **`皮克Pixel`**（衬线粗体）+ `vnipanda.xyz`（等宽次级），右侧 `作品`、`文章`、`在线试玩`、`关于` + 暗色切换按钮。移动端保持干净折叠或紧凑横排，不遮挡内容。
- 作品网格：桌面 2 列（`/works` 可 2 列大卡），移动单列；卡片顶部为 `16:9` 或 `16:10` 裁剪封面（`object-cover`），底部为分类/战绩标签 + 衬线标题 + 2 行摘要 + 元数据与「预览 / 直达 →」。
- 写作列表：纯瑞士目录行（左：等宽日期 `YYYY-MM-DD`，中：标题，右：分类/阅读时长），无冗长卡片堆砌。

## 5. 交互与微动效

- **克制动效**：卡片 Hover 仅轻微上浮 `translateY(-2px)` + 边框切换 `--line-strong`（`180ms ease`）。
- **主题切换**：首屏防闪烁内联脚本读取 `localStorage.theme`（默认永远为 `light` 暖纸，除非用户手动切到 `dark`）。
- **作品预览弹窗**：点击任意作品卡片打开居中编辑部详情卡（支持 `ESC`、点遮罩关闭、键盘焦点友好），展示多图/海报、核心数据指标条、项目介绍、外链直达、站内在线试玩入口及关联复盘文章入口。
- **在线试玩页 `/play/`**：顶部保留 `48px` 极简返回栏（`← 返回 皮克Pixel` + 游戏标题 + `全屏` + `新窗口打开`），下方全高度内嵌 `/play/chroma-vortex/index.html`，做到零干扰畅玩。

## 6. 响应式与可访问性

- 移动端（375px）无横向溢出、按钮点击热区 `>= 36px`、正文清晰可读。
- 所有图片具备清晰 `alt` 与合理的 `loading="lazy"`（首屏图 eager）。
- 满足清晰对比度（暖纸 `#1B1917` on `#F8F5EE` 对比度 > 14:1；暗房 `#EDE8DE` on `#141311` > 14:1）。
