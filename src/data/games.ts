export interface MiniGame {
  id: string;
  title: string;
  subtitle: string;
  statValue: string;
  statDetail: string;
  summary: string;
  cover: string;
  playUrl: string;
  previewUrl: string;
}

function game(
  id: string,
  title: string,
  info: Pick<MiniGame, "subtitle" | "statValue" | "statDetail" | "summary" | "cover">,
): MiniGame {
  return {
    id,
    title,
    ...info,
    playUrl: `/play/?game=${id}`,
    previewUrl: `/play/${id}/index.html?preview=1`,
  };
}

export const games = {
  cream: game("quan-jiao-jin-qu", "全搅进去", {
    subtitle: "0 卡甜品 · 搅奶油",
    statValue: "5,600+ 人玩过",
    statDetail: "1.1 万+ 次游玩 · 次日留存 9.1%",
    summary:
      "在小红书笔记里搅一杯 0 卡电子甜品。72 关闯关加自由自助吧，6 种实拍小料各有独立物理手感，原创配乐纯 WebAudio 合成。",
    cover: "/images/works/quanjiaojinqu-01.jpg",
  }),
  phonecase: game("quan-ji-shang-qu", "全挤上去", {
    subtitle: "奶油胶手机壳 DIY",
    statValue: "2,300+ 人玩过",
    statDetail: "4,000+ 次游玩 · 单篇收藏 840+",
    summary:
      "纯 Canvas 2D 立体裱花引擎，适配 5 款 iPhone 镜头模组。挤奶油胶、按 3D 树脂配件，一键导出高清定制图和 DIY 材料清单。",
    cover: "/images/works/quanjishangqu-01.jpg",
  }),
  beads: game("quan-chuan-qi-lai", "全串起来", {
    subtitle: "玉石手串 DIY",
    statValue: "小红书已上线",
    statDetail: "纯 Canvas 2D · 40 KB 零图片",
    summary:
      "把选原石、打灯看水头、自由配珠串手串和盘玩包浆装进 40 KB 轻量小包，做完还能测估值并一键生成参考图晒进评论区。",
    cover: "/images/works/quanchuanqilai-01.jpg",
  }),
} as const;

export const gameList: MiniGame[] = Object.values(games);
