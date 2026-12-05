import { postUrl, type Post } from "./blog";
import { gameList } from "./games";
import { absoluteUrl, workPath } from "./seo";
import { codeRepositories, creator, creatorStats, platforms, projects, site } from "./site";
import { categories, works } from "./works";

function textLink(name: string, path: string) {
  const label = name.replace(/\s+/g, " ").replace(/[\\[\]]/g, "\\$&");
  const url = absoluteUrl(path);
  return `[${label}](${/[()]/.test(url) ? `<${url}>` : url})`;
}

function overview() {
  return [
    `官网：${absoluteUrl("/")}`,
    "",
    `### 创作者：${site.name}`,
    creator.description,
    `常用名称：${creator.alternateName.join("、")}`,
    "",
    "### 创作数据",
    ...creatorStats.map(({ value, label, detail }) => `- ${label}：${value}（${detail}）`),
  ].join("\n");
}

function siteLinks() {
  return [
    "## 站内入口与平台",
    ...Object.entries({ 首页: "/", 作者简介: "/about/", 作品馆: "/works/", 文章归档: "/blog/", 在线试玩: "/play/" })
      .map(([name, path]) => `- ${textLink(name, path)}`),
    ...platforms.map(([name, path]) => `- ${textLink(name, path)}`),
    `- ${textLink("微信视频号", "/#connect")}：@${site.channelsName} · ${site.channelsId}`,
    "",
    "## 项目链接与开源仓库",
    ...projects.filter(([, url]) => url !== codeRepositories["chroma-vortex"])
      .map(([name, url]) => `- ${textLink(name, url)}`),
    ...Object.entries(codeRepositories).map(([name, url]) => `- ${textLink(name + " GitHub 仓库", url)}`),
  ].join("\n");
}

export function llmsIndex(posts: Post[]) {
  return [
    `# ${site.name} · 个人创作目录`,
    "",
    `> ${site.description}`,
    "",
    overview(),
    "",
    siteLinks(),
    "",
    "## 全部作品",
    ...works.map((work) =>
      `- ${textLink(work.title, workPath(work))}: ${categories[work.type]} · ${work.statValue}（${work.statDetail}）。${work.summary}`,
    ),
    "",
    "## 收录小游戏（在线试玩）",
    ...gameList.map((item) =>
      `- ${textLink(`《${item.title}》`, item.playUrl)}: ${item.subtitle} · ${item.statValue}（${item.statDetail}）。${item.summary}`,
    ),
    "",
    "## 全部博客文章",
    ...posts.map((post) => {
      const { title, date, category, description } = post.data;
      return `- ${textLink(title, postUrl(post))}: ${date.slice(0, 10)} · ${category}。${description.replace(/\s+/g, " ")}`;
    }),
    "",
    "## Optional",
    `- ${textLink("全站内容全文", "/llms-full.txt")}: 含完整作品介绍和全部博客 Markdown 正文。`,
    "",
  ].join("\n");
}

export function llmsFull(posts: Post[]) {
  const workSections = works.map((work) => [
    `### ${work.title}`,
    "",
    `- 作品页：${absoluteUrl(workPath(work))}`,
    `- 分类：${categories[work.type]}`,
    `- 核心成绩：${work.statValue}（${work.statDetail}）`,
    ...work.metrics.map(({ label, value }) => `- ${label}：${value}`),
    ...work.links.flatMap(({ label, href }) => href ? [`- ${textLink(label, href)}`] : []),
    "",
    work.summary,
    "",
    work.description.join("\n\n"),
    "",
    "#### 核心看点",
    ...work.highlights.map((highlight) => `- ${highlight}`),
  ].join("\n"));

  const articleSections = posts.map((post) => {
    const { title, date, updated, category, tags, description } = post.data;
    return [
      `### ${title}`,
      "",
      `- 永久链接：${absoluteUrl(postUrl(post))}`,
      `- 作者：${site.name}`,
      `- 发布日期：${date}`,
      ...(updated ? [`- 更新日期：${updated}`] : []),
      `- 分类：${category}`,
      `- 标签：${tags.join("、")}`,
      `- 摘要：${description}`,
      "",
      "#### 原始 Markdown 正文",
      "",
      post.body ?? "",
    ].join("\n");
  });

  return [
    `# ${site.name} · 全站内容全文`,
    "",
    "## 站点概况",
    "",
    site.description,
    "",
    overview(),
    "",
    siteLinks(),
    "",
    "## 作品",
    "",
    workSections.join("\n\n"),
    "",
    "## 博客文章",
    "",
    articleSections.join("\n\n---\n\n"),
    "",
  ].join("\n");
}
