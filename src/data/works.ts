import { games } from "./games";
import { codeRepositories, gameRepository, site } from "./site";

export const categories = {
  video: "AI 短片",
  game: "小游戏",
  tool: "工具 & 开源",
} as const;

export interface WorkLink {
  label: string;
  href?: string;
  copy?: string;
  primary?: boolean;
}

export interface Work {
  id: string;
  type: keyof typeof categories;
  featured: boolean;
  title: string;
  images: string[];
  summary: string;
  description: string[];
  highlights: string[];
  statValue: string;
  statDetail: string;
  metrics: { value: string; label: string }[];
  links: WorkLink[];
  playUrl?: string;
}

const douyinProfileLink = { label: "抖音个人主页", href: site.douyin };
const douyinCopyLink = { label: "复制抖音号", copy: site.douyinId };
const redLink = { label: "小红书主页", href: site.red };
const gameSourceLink = { label: "GitHub 仓库", href: gameRepository };

export const works: Work[] = [
  {
    id: "revive",
    type: "video",
    featured: true,
    title: "复活者计划 RE:VIVE",
    images: ["/images/works/revive-ep02.jpg", "/images/works/revive-main.jpg"],
    summary:
      "人类灭绝 243 年后，AI 决定复活一个人。完美世界的第一个意外就此发生。",
    description: [
      "《复活者计划》是我用 AI 从零拍出来的轻科幻连续短剧，一共更新了 11 集。故事设定在人类灭绝 243 年后：接管地球的 AI 建好了零出错的完美世界，却出于好奇决定复活一个人类，结果很快发现真正让系统宕机的，正是人类那点捉摸不透的情绪、吐槽和离谱需求。",
      "系列里跑得最猛的是第 2 集《Codex、Grok、Claude 宕机了，人类崩溃了》，单集破 67 万播放、2.2 万点赞、9,649 次分享，直接带走 937 个粉。后面接着拍了“AI 把我夸到起飞”“只改一个小地方最后改了 17 版”“AI 完美女友”等单集，腰部大多稳在 1–3 万播。",
      "拍完 11 集最大的收获不是某个提示词技巧，而是摸清了连续剧怎么稳住画风和角色脸不崩——用四宫格角色卡锁设定、按镜头任务拆 Seedance 分镜，再用实打实的完播和分享数据反推下一集剧本该写什么。",
    ],
    highlights: [
      "11 集完整世界观连载，合集总播放 82 万、累计吸粉 1,506（占抖音涨粉近九成）",
      "爆款第 2 集单条 67 万播放、9,649 分享，精准踩中程序员与 AI 用户的共鸣点",
      "第 7 集《只让 AI 改一个小地方，最后做了 17 版》完播率做到 33.7%",
      "沉淀出四宫格角色基准卡、逐镜分镜与 8 项剧本筛稿门槛，解决角色崩脸和节奏拖沓",
    ],
    statValue: "82 万播放",
    statDetail: "11 集 · 单集最高 67 万 · 吸粉 1,506",
    metrics: [
      { value: "82 万", label: "合集累计播放" },
      { value: "67 万", label: "单集最高（第2集）" },
      { value: "9,649", label: "单集最高分享" },
      { value: "1,506", label: "系列累计吸粉" },
    ],
    links: [
      { label: "抖音看第 2 集", href: "https://v.douyin.com/C7EAI2PTHYs/", primary: true },
      douyinProfileLink,
      douyinCopyLink,
    ],
  },
  {
    id: "cream",
    type: "game",
    featured: true,
    title: games.cream.title,
    images: [
      "/images/works/quanjiaojinqu-01.jpg",
      "/images/works/quanjiaojinqu-02.jpg",
      "/images/works/quanjiaojinqu-03.jpg",
      "/images/works/quanjiaojinqu-04.jpg",
    ],
    summary:
      "一份 0 卡电子甜品。在小红书笔记里搅奶油，感受六种小料各自的手感。",
    description: [
      "《全搅进去》是一款挂在小红书笔记左下角、点开不用下载就能直接玩的 0 卡解压甜品小游戏。当时想做个半夜刷到会莫名想搅两下的小东西，嫌纯代码画出来的奶油太像塑料涂色，就直接喂真实奶油照片调拉丝和光影，再给 6 种实拍小料分别调了物理手感——珍珠会 duang 地弹跳，奥利奥会慢慢沉下去，彩糖跟着勺子旋转散开。",
      "为了让小红书小工具秒开，整包压到了 1.1 MB（远低于平台 10 MB 上限），连原创背景音乐《糖勺跳跳》和搅拌音效都没放音频文件，全部用 WebAudio 代码实时合成。玩法拆成 72 关闯关和自由甜品自助吧：前两关留进度条带你上手，第 3 关直接收走进度条让你盲搅，翻车还能喜提“草莓粉底液”。",
      "上线后已经有 4,600+ 位玩家体验，版本也跟着评论区一路听劝更到 V1.1.3——连夜修掉了平板和荣耀老内核的绿屏问题，把大家点菜的“巧克力香蕉”加了进去，还做了 540×675 甜品出杯小票图，方便一键晒到评论区比拼。",
    ],
    highlights: [
      "小红书正式上线，已有 4,600+ 人游玩，零安装点开笔记左下角即玩",
      "72 关渐进闯关 + 甜品自助吧 + 成就手账，6 种实拍小料各有独立物理反馈",
      "原创配乐《糖勺跳跳》与立体声搅拌音效纯 WebAudio 合成，整包仅 1.1 MB",
      "支持一键生成 540×675 出杯小票晒评论区，同时支持在本站试玩室直接体验",
    ],
    statValue: "4,600+ 人玩过",
    statDetail: "小红书已发布 · 72 关 · 1.1 MB",
    metrics: [
      { value: "4,600+", label: "小红书玩家使用" },
      { value: "72 关", label: "甜品闯关与自助吧" },
      { value: "1.1 MB", label: "零依赖整包体积" },
      { value: "V1.1.3", label: "听劝持续更新" },
    ],
    playUrl: games.cream.playUrl,
    links: [
      { label: "在线直接试玩", href: games.cream.playUrl, primary: true },
      redLink,
      gameSourceLink,
    ],
  },
  {
    id: "codin",
    type: "tool",
    featured: true,
    title: "Nano Codin",
    images: ["/images/works/nano-codin-01.jpg", "/images/works/nano-codin-02.jpg"],
    summary:
      "一个 async loop，八个编码工具。在终端里搭起自己的 TypeScript Coding Agent。",
    description: [
      "用多了各种 Coding Agent 之后，我一直想弄明白它们去掉营销外壳后最干净的骨架长什么样，于是写了 Nano Codin。它既是能直接 `npm install -g nano-codin` 跑起来的终端 AI 编程助手，也是一套能按模块嵌进自己项目里的轻量 TypeScript 引擎。",
      "v0.2.1 做了一次彻底的减法：拆掉了早期重型的图编排框架，把核心收敛成大约 110 行的极简异步循环和一份统一的事件流水账（`Session.events[]`）。界面渲染、发给模型的上下文、改后测试验收和本地崩溃存档全部从同一份 append-only JSONL 日志里算出来，互相不打架。",
      "安全边界全部写死在代码里而不是靠 Prompt 口头叮嘱：改文件先记指纹防误覆盖、危险终端命令先弹窗询问 `[y] 本次 / [a] 会话 / [n] 拒绝`、改完代码没跑通测试会被验收层直接拦下，中途崩了也能随时续接。",
    ],
    highlights: [
      "~110 行核心循环 + 统一 `Session.events[]` 流水账，几分钟就能读透全部主流程",
      "内置 8 个安全工具（文件读写、原子替换、受控 Shell），写操作防覆盖、命令先审批",
      "改完代码强制跑测试验收，支持 append-only JSONL 断点续接与 `--review` 离线复盘",
      "拆成 6 个独立子模块（`/models`、`/tools`、`/session` 等），可当 CLI 用也能嵌入业务项目",
    ],
    statValue: "v0.2.1 开源",
    statDetail: "~110 行核心循环 · 8 编码工具",
    metrics: [
      { value: "~110 行", label: "极简核心循环" },
      { value: "8 个", label: "安全文件与终端工具" },
      { value: "6 模块", label: "可按需嵌入架构" },
      { value: "JSONL", label: "统一流水账与续跑" },
    ],
    links: [
      { label: "项目官网", href: "https://nano-codin.vnipanda.xyz/", primary: true },
      { label: "GitHub", href: codeRepositories["Nano Codin"] },
      { label: "阅读开发手记", href: "/2026/03/22/我做了一个自己的-Coding-Agent-CLI：nano-codin/" },
    ],
  },
  {
    id: "absurd",
    type: "video",
    featured: true,
    title: "现实荒诞短片",
    images: [
      "/images/works/first-profit.jpg",
      "/images/works/mirror-mister.jpg",
      "/images/works/lost-sync.jpg",
    ],
    summary:
      "把当代职场与 AI 日常拍成黑色幽默。飞行汽车要交过路费，镜子里的我还在度假。",
    description: [
      "和连载科幻剧《复活者计划》不同，《现实荒诞短片》是 8 部各自独立成篇的黑色幽默小短片，专门拿当代职场、消费焦虑和 AI 热潮开涮——比如“车都进化到能飞了，高速过路费还是绕不过去”“国庆调休把时间偷走了”“2036 年找工作要求自带 200 个 Agent 员工”。",
      "合集里最出圈的是《先挣谁的钱》：当所有失败都被甩锅给“认知不够、执行力不够”，真正该问的是谁先赚了你的钱。这条单条跑了 11.6 万播放、2,385 次分享和 1,132 次收藏，成了很多观众转发吐槽的“社交嘴替”。另外《飞行汽车过路费》完播率做到 34.2%，《镜子里的我，还在度假》和《时间移动》也都过了万播。",
      "做这个系列时也顺手验证了一个反常识的规律：单集脑洞片哪怕完播率超过 34%，涨粉效率也远不如连续剧，但它最适合高频测试选题、打磨黑色幽默的叙事节奏。",
    ],
    highlights: [
      "收录 8 部独立黑色幽默短片，合集累计播放 16.6 万",
      "代表作《先挣谁的钱》单条 11.6 万播放、2,385 次分享、1,132 次收藏",
      "《飞行汽车过路费》完播率 34.2%，《镜子里的我，还在度假》《时间移动》均破万播",
      "围绕职场调休、AI 裁员焦虑、Agent 打工等真实痛点，主打一分半讲透一个荒诞反转",
    ],
    statValue: "16.6 万播放",
    statDetail: "8 部 · 代表作 11.6 万 · 完播 34.2%",
    metrics: [
      { value: "16.6 万", label: "合集累计播放" },
      { value: "11.6 万", label: "《先挣谁的钱》播放" },
      { value: "2,385", label: "单条最高分享" },
      { value: "34.2%", label: "单条最高完播率" },
    ],
    links: [
      { label: "抖音看代表作", href: "https://v.douyin.com/QzEDhu2lWA0/", primary: true },
      douyinProfileLink,
      douyinCopyLink,
    ],
  },
  {
    id: "phonecase",
    type: "game",
    featured: true,
    title: `${games.phonecase.title} · 奶油胶手机壳 DIY`,
    images: ["/images/works/quanjishangqu-01.jpg", "/images/works/quanjishangqu-02.jpg"],
    summary:
      "在手机壳上挤立体奶油胶、按 3D 树脂配件，还能一键导出 750×1200 高清定制图和材料清单。",
    description: [
      "做完《全搅进去》之后，很多玩家喜欢这种动手解压的电子手作感，于是接着做了第二款 0 卡解压小游戏《全挤上去》（Cream Atelier）——把小红书上很火的奶油胶手机壳 DIY 搬进浏览器，不用买胶、不怕翻车、也不用等晾干。",
      "吸取了上一款游戏在老设备上 WebGL 偶发绿屏的教训，这一作的立体裱花引擎全程用纯 Canvas 2D 实现，零 WebGL 依赖，手机、平板和电脑都能稳稳跑起来。支持 iPhone 17 Pro Max 到 iPhone 16 五款机型的真实镜头模组（横向三摄条、药丸双摄、方圆三摄），换机型会自动重算奶油避让裁剪。",
      "除了 18 关渐进接单闯关和自由挤壳工坊，做完手机壳还能一键保存 750×1200 正面无倾斜高清定制图和 540×675 DIY 材料清单小票——写清楚用了哪种底壳、几号花嘴和哪些配件，真的拿去发给淘宝定制店都能直接照着做。",
    ],
    highlights: [
      "适配 iPhone 17 Pro Max / 17 Pro / 17 / 16 Pro Max / 16 五款机型，自动贴合镜头模组裁剪",
      "纯 Canvas 2D 零 WebGL 立体裱花引擎，支持波浪 / 玫瑰 / 丝带 3 款花嘴与 8 色奶油胶（含 3 款双色拼挤）",
      "内置奶油小熊、亮面草莓、粉色蝴蝶结等 8 款 3D 树脂配件，以及珍珠、糖针、细闪点缀",
      "18 关接单闯关 + 自由工坊 + 12 格作品集，支持导出 750×1200 高清定制图与 DIY 材料清单小票",
    ],
    statValue: "在线可玩",
    statDetail: "5 款 iPhone 机型 · 18 关接单",
    metrics: [
      { value: "5 款", label: "iPhone 动态镜头适配" },
      { value: "18 关", label: "渐进式接单闯关" },
      { value: "8 款", label: "3D 树脂配件 + 3 款花嘴" },
      { value: "750×1200", label: "高清定制图与材料小票" },
    ],
    playUrl: games.phonecase.playUrl,
    links: [
      { label: "在线直接试玩", href: games.phonecase.playUrl, primary: true },
      redLink,
      gameSourceLink,
    ],
  },
  {
    id: "pipeline",
    type: "tool",
    featured: true,
    title: "全自动 AI 讲解视频生产线",
    images: ["/images/works/xhs-ai-share.jpg"],
    summary: "写下一份 topic.md，让脚本、分镜、自己的声音和竖屏画面依次成形。",
    description: [
      "拍完十几部 AI 短片后，我想把角色防崩脸、画风定调、去塑料感这些实操经验做成竖屏讲解发小红书，但每次写逐字稿、录旁白、对字幕、手动剪辑太费工夫，干脆用程序员的方式搭了一套全自动视频生产线。",
      "整套流水线把 Codex、Remotion 和本机离线 TTS 串在了一起：我只需要写一份 `topic.md` 和几条真实踩坑想法，Codex 会自动拆成口播稿和结构化分镜 JSON，调用本地在 Apple Silicon 上跑的 IndexTTS 2.5 MLX 生成配音，再由 Remotion 渲染成 1080×1920 竖屏“深色手绘无限画布”风格视频，最后还会自动抽帧拼接触表做视觉自检，防止字幕压图或排版溢出。",
      "这套流程已经稳定跑出了 4 集 AI 创作实战分享，涵盖角色一致性、画风锁定、四步去塑料感和 5 秒电影感镜头拆解，把原本要折腾一整晚的后期压成了改文档加跑脚本。",
    ],
    highlights: [
      "单文件驱动：写完 `topic.md` 即可自动走完写稿、分镜 JSON、配音、渲染与抽帧验收",
      "基于 Remotion 打造统一视觉语言的 1080×1920 竖屏“深色手绘无限画布”动画模板",
      "配套 Apple Silicon 本机离线的 IndexTTS 2.5 MLX 音色工作室，支持零样本声音克隆与语速精调",
      "已稳定产出 4 集干货分享成片，把重复剪辑外包给代码，人的精力只花在选题和最终审美把关",
    ],
    statValue: "4 集成片",
    statDetail: "Codex + Remotion + 本地 MLX",
    metrics: [
      { value: "4 集", label: "已产出成片" },
      { value: "IndexTTS", label: "本机 MLX 音色克隆" },
      { value: "1080×1920", label: "竖屏手绘无限画布" },
      { value: "1 文件", label: "topic.md 自动驱动" },
    ],
    links: [{ ...redLink, primary: true }],
  },
  {
    id: "gallery",
    type: "tool",
    featured: false,
    title: "Nano Gallery",
    images: ["/images/works/nano-gallery-01.jpg", "/images/works/nano-gallery-02.jpg"],
    summary: "一座自托管的 AI 生图模板画廊，收录可复用的提示词、参考图与 Remix 玩法。",
    description: [
      "平时测 Gemini / Nano Banana Pro 生图玩法时，好用的提示词、结构化 JSON、参考图组合和画幅比例很容易散落在聊天记录里，过两天就找不着了。于是做了 Nano Gallery（Nano Banana Pro 画廊），把跑通的生图配方整理成一座带实拍效果图的视觉模板库。",
      "画廊目前收录了 20 个公开精选模板，覆盖室内毛坯到精装连续改造序列、垂直商品爆炸图、厚涂油画壁纸、电影合成自拍等玩法。每张模板卡都标清了画幅比例（`4:3`、`3:4`、`9:16`）和所需参考图数量，支持关键词即时搜索、一键复制提示词、个人收藏以及直接在线试玩演示。",
      "架构上用 Next.js 搭配自托管 PostgreSQL 和对象存储。最早跑在云端 Supabase 上，后来为了省心、响应更快、数据完全可控，亲手把数据库、认证和文件存储整套迁回了阿里云自有服务器，现在稳定长期在线运行。",
    ],
    highlights: [
      "精选 20+ 公开生图模板，覆盖连续场景改造、商品爆炸图、油画质感与人像合成等实用玩法",
      "支持标题与提示词即时检索、参考图数量与画幅标注、一键复制 Prompt 与个人收藏夹",
      "支持中英双语切换与在线演示入口，方便直接基于已有模板做 Remix 二次创作",
      "Next.js + 自托管 PostgreSQL 与存储，已从云端 Supabase 完整迁回阿里云自有服务器稳定运行",
    ],
    statValue: "20+ 模板上线",
    statDetail: "Next.js · 阿里云自托管 PostgreSQL",
    metrics: [
      { value: "20+", label: "精选公开生图模板" },
      { value: "一键复制", label: "Prompt / JSON 与参考图" },
      { value: "Next.js", label: "全栈 Web 与双语界面" },
      { value: "自托管", label: "阿里云 PostgreSQL 架构" },
    ],
    links: [
      { label: "打开画廊", href: "https://nano-gallery.vnipanda.xyz/", primary: true },
      { label: "GitHub", href: codeRepositories["Nano Gallery"] },
    ],
  },
];
