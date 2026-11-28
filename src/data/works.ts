import { site } from "./site";
export const categories = {
  video: "AI 短片",
  game: "小游戏",
  tool: "工具 & 开源",
} as const;
export interface Work {
  id: string;
  type: keyof typeof categories;
  featured: boolean;
  title: string;
  tag: string;
  images: string[];
  summary: string;
  description: string;
  metrics: string[];
  links: [string, string][];
}

export const works: Work[] = [
  {
    id: "revive",
    type: "video",
    featured: true,
    title: "复活者计划 RE:VIVE",
    tag: "11 集 · 82 万播",
    images: ["/images/works/revive-ep02.jpg", "/images/works/revive-main.jpg"],
    summary:
      "人类灭绝 243 年后，AI 决定复活一个人。完美世界的第一个意外就此发生。",
    description:
      "建立完美世界的 AI 尝试复活一名人类，却因那点不可预测性集体陷入恐慌。第 2 集《Codex、Grok、Claude 宕机了》单集破 67 万播放，获得 9,649 次分享。",
    metrics: ["合集播放 82 万", "单集最高 67 万", "累计吸粉 1,506"],
    links: [["抖音看短片", site.douyin]],
  },
  {
    id: "cream",
    type: "game",
    featured: true,
    title: "全搅进去",
    tag: "72 关 · 1.1 MB",
    images: [
      "/images/works/quanjiaojinqu-01.jpg",
      "/images/works/quanjiaojinqu-02.jpg",
      "/images/works/quanjiaojinqu-03.jpg",
      "/images/works/quanjiaojinqu-04.jpg",
    ],
    summary:
      "一份 0 卡电子甜品。在小红书笔记里搅奶油，感受六种小料各自的手感。",
    description:
      "用真实奶油照片调拉丝，让 6 种小料各有物理手感。代码实时合成原创 BGM《糖勺跳跳》，整包只有 1.1 MB。在小红书笔记左下角就能开玩。",
    metrics: ["整包体积 1.1 MB", "闯关模式 72 关", "当前版本 V1.1.3"],
    links: [
      [
        "小红书体验",
        "https://www.xiaohongshu.com/search_result?keyword=皮克Pixel%20全搅进去",
      ],
      ["试玩开源版", "/play/"],
    ],
  },
  {
    id: "chroma",
    type: "game",
    featured: true,
    title: "Chroma Vortex 湿颜料调色",
    tag: "在线可玩 · 开源",
    images: ["/images/works/chroma-vortex.webp"],
    summary: "在浏览器里推开湿颜料，混出目标色，把调好的颜色收进自己的色卡册。",
    description:
      "《全搅进去》的开源湿颜料工程版。使用 RYB 物理混合模型、Three.js 表面渲染与 Canvas 2D 回退，包含调色关卡、色卡收藏与油彩画室。",
    metrics: ["调色关卡 12 关", "渲染引擎 WebGL", "开源协议 MIT"],
    links: [
      ["在线直接试玩", "/play/"],
      ["GitHub", "https://github.com/xcxyh/chroma-vortex"],
    ],
  },
  {
    id: "codin",
    type: "tool",
    featured: true,
    title: "Nano Codin",
    tag: "v0.2.1 · 开源",
    images: ["/images/works/nano-codin.svg"],
    summary:
      "一个 async loop，八个编码工具。在终端里搭起自己的 TypeScript Coding Agent。",
    description:
      "从一个极简异步循环出发，把命令审批、工具调用与 append-only JSONL 崩溃容错日志放进一个 TypeScript Coding-Agent Harness 与终端 CLI。",
    metrics: ["最新版本 v0.2.1", "核心循环 1 Loop", "会话存储 JSONL"],
    links: [
      ["项目官网", "https://nano-codin.vnipanda.xyz/"],
      ["GitHub", "https://github.com/xcxyh/nanoCodin"],
      [
        "阅读开发手记",
        "/2026/03/22/我做了一个自己的-Coding-Agent-CLI：nano-codin/",
      ],
    ],
  },
  {
    id: "absurd",
    type: "video",
    featured: true,
    title: "现实荒诞短片",
    tag: "8 部 · 16.6 万播",
    images: [
      "/images/works/first-profit.jpg",
      "/images/works/mirror-mister.jpg",
      "/images/works/lost-sync.jpg",
    ],
    summary:
      "把当代职场与 AI 日常拍成黑色幽默。飞行汽车要交过路费，镜子里的我还在度假。",
    description:
      "从《先挣谁的钱》（11.6 万播放、2,385 次分享）到《飞行汽车过路费》（完播率 34.2%），还收录《镜子里的我还在度假》《时间移动》《2036 自带 200 个 Agent 找工作》。",
    metrics: ["合集播放 16.6 万", "代表作 11.6 万", "最高完播 34.2%"],
    links: [["抖音看短片", site.douyin]],
  },
  {
    id: "pipeline",
    type: "tool",
    featured: true,
    title: "全自动 AI 讲解视频生产线",
    tag: "Remotion · MLX",
    images: ["/images/works/xhs-ai-share.jpg"],
    summary: "写下一份 topic.md，让脚本、分镜、自己的声音和竖屏画面依次成形。",
    description:
      "Codex 与 Remotion 生成深色手绘无限画布，本地 IndexTTS 2.5 MLX 音色工作室负责配音。从写稿、分镜 JSON、渲染到抽帧自检，已完成 4 集 AI 创作分享。",
    metrics: ["已出成片 4 集", "本地配音 IndexTTS", "交付规格 1080×1920"],
    links: [["小红书看成片", site.red]],
  },
  {
    id: "gallery",
    type: "tool",
    featured: false,
    title: "Nano Gallery",
    tag: "Next.js · PostgreSQL",
    images: ["/images/works/nano-gallery.svg"],
    summary: "一座自托管的 AI 生图模板画廊，收集可以再次使用的图像创作方法。",
    description:
      "使用 Next.js、自托管 PostgreSQL 与文件存储。从云端 Supabase 迁回阿里云自有服务器。",
    metrics: ["框架 Next.js", "数据库 PostgreSQL"],
    links: [
      ["打开画廊", "https://nano-gallery.vnipanda.xyz/"],
      ["GitHub", "https://github.com/xcxyh/nano-gallery"],
    ],
  },
  {
    id: "ledger",
    type: "tool",
    featured: false,
    title: "房贷与家庭财务账本",
    tag: "财务工具 · 自托管",
    images: ["/images/works/fangdai-cover.jpg"],
    summary: "把家庭收支和房贷放进一本像素风账本，算一算提前还贷会发生什么。",
    description:
      "自托管在阿里云的个人房贷与家庭财务追踪工具，包含提前还贷测算。",
    metrics: ["功能 提前还贷测算", "部署 阿里云"],
    links: [
      ["打开账本", "https://fangdai-tracker.vnipanda.xyz/"],
      ["GitHub", "https://github.com/xcxyh/fangdai-tracker"],
    ],
  },
];
