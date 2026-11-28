export const site = {
  name: "皮克Pixel",
  description:
    "皮克Pixel 的个人创作目录。Agent 工程师，以前写客户端；业余做视频、自媒体与副业探索，收着拍过的片、做过的小东西和一路写下的手记。",
  douyin: "https://v.douyin.com/OFeOuwoQBQc/",
  douyinId: "neo10084",
  channelsName: "皮克Pixel",
  channelsId: "sphfye9JBLHs56O",
  red: "https://www.xiaohongshu.com/user/profile/5e8731dc00000000010034a8",
  redId: "195877121",
  github: "https://github.com/xcxyh",
  icp: "粤ICP备2025490691号",
  icpUrl: "https://beian.miit.gov.cn/",
};
export const platforms = [
  ["抖音", site.douyin],
  ["小红书", site.red],
  ["GitHub", site.github],
  ["RSS", "/rss.xml"],
];
export const gameRepository = "https://github.com/xcxyh/chroma-vortex";
export const projects = [
  ["Nano Codin", "https://nano-codin.vnipanda.xyz/"],
  ["Nano Gallery", "https://nano-gallery.vnipanda.xyz/"],
  ["小游戏开源仓库", gameRepository],
];

export const creatorStats = [
  { value: "98万+", label: "AI 短片累计播放", detail: "单集最高 67 万" },
  { value: "4,600+", label: "小游戏累计游玩", detail: "《全搅进去》小红书上线" },
  { value: "2,500+", label: "全网关注粉丝", detail: "抖音 · 视频号 · 小红书" },
  { value: "3.5万+", label: "全网获赞与收藏", detail: "跨平台持续增长" },
];

export interface SocialProfile {
  id: string;
  platform: string;
  handle: string;
  note: string;
  qr: string;
  href?: string;
  linkLabel?: string;
  copyValue: string;
  copyLabel: string;
}

export const socialProfiles: SocialProfile[] = [
  {
    id: "douyin",
    platform: "抖音",
    handle: `@皮克Pixel · ${site.douyinId}`,
    note: "AI 科幻短剧与现实荒诞短片",
    qr: "/img/qr-douyin.jpg",
    href: site.douyin,
    linkLabel: "打开抖音主页",
    copyValue: site.douyinId,
    copyLabel: "复制抖音号",
  },
  {
    id: "channels",
    platform: "微信视频号",
    handle: `@${site.channelsName}`,
    note: "微信扫码关注 · 短片与创作分享",
    qr: "/img/qr-channels.jpg",
    copyValue: site.channelsName,
    copyLabel: "复制名称搜索",
  },
  {
    id: "xiaohongshu",
    platform: "小红书",
    handle: `@皮克Pixel · ${site.redId}`,
    note: "0 卡解压小游戏与 AI 创作日常",
    qr: "/img/qr-xiaohongshu.jpg",
    href: site.red,
    linkLabel: "打开小红书主页",
    copyValue: site.redId,
    copyLabel: "复制小红书号",
  },
];
