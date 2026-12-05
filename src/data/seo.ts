import { postUrl, reading, type Post } from "./blog";
import { gameList } from "./games";
import { codeRepositories, creator, projects, site } from "./site";
import { works, type Work } from "./works";

export const siteUrl = "https://vnipanda.xyz";
export const websiteId = "https://vnipanda.xyz/#website";
export const personId = "https://vnipanda.xyz/#person";

export const absoluteUrl = (path: string) => new URL(path, siteUrl).href;
export const workPath = (work: Work) => `/works/${work.id}/`;

const person = {
  "@type": "Person",
  "@id": personId,
  name: site.name,
  alternateName: creator.alternateName,
  url: absoluteUrl("/about/"),
  image: absoluteUrl("/img/icon.png"),
  jobTitle: creator.jobTitle,
  description: creator.description,
  knowsAbout: creator.knowsAbout,
  sameAs: [...new Set([
    site.github,
    site.douyin,
    site.red,
    ...projects.map(([, url]) => url),
    ...Object.values(codeRepositories),
  ])],
};

const website = {
  "@type": "WebSite",
  "@id": websiteId,
  name: site.name,
  url: absoluteUrl("/"),
  description: site.description,
  inLanguage: "zh-CN",
  publisher: { "@id": personId },
};

export const seoPages = {
  about: { path: "/about/", name: "关于皮克Pixel", description: creator.description },
  works: {
    path: "/works/",
    name: "作品馆",
    description: "浏览皮克Pixel 的全部作品，涵盖 AI 短片、浏览器小游戏、创作工具与开源项目。",
  },
  blog: {
    path: "/blog/",
    name: "文章归档",
    description: "按年份与分类浏览皮克Pixel 关于工程、AI 创作、工作与生活的手记。",
  },
  play: {
    path: "/play/",
    name: "在线试玩",
    description: "在浏览器里试玩皮克Pixel 的《全搅进去》《全挤上去》《全串起来》，体验搅奶油、奶油胶手机壳 DIY 与玉石手串 DIY。",
  },
  notFound: {
    path: "/404.html",
    name: "页面未找到",
    description: "这个地址没有对应的页面。可以返回皮克Pixel 的创作目录，或到文章归档查找。",
  },
};

type SchemaNode = { "@id": string; [key: string]: unknown };
type PageDetails = { path: string; name: string; description: string };

function graph(...nodes: SchemaNode[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export type JsonLd = ReturnType<typeof graph>;

function webPage({ path, name, description }: PageDetails, type = "WebPage") {
  const url = absoluteUrl(path);
  return {
    "@type": type,
    "@id": url + "#webpage",
    url,
    name,
    description,
    isPartOf: { "@id": websiteId },
    inLanguage: "zh-CN",
  };
}

function breadcrumb(page: PageDetails, ...parents: PageDetails[]) {
  const entries = [{ path: "/", name: "首页" }, ...parents, page];
  return {
    "@type": "BreadcrumbList",
    "@id": absoluteUrl(page.path) + "#breadcrumb",
    itemListElement: entries.map(({ path, name }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}

function itemList(id: string, name: string, entries: { name: string; url: string; item: SchemaNode }[]) {
  return {
    "@type": "ItemList",
    "@id": id,
    name,
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...entry,
    })),
  };
}

function workItem(work: Work) {
  const url = absoluteUrl(workPath(work));
  return { name: work.title, url, item: { "@id": url + "#work" } };
}

const workTypes = { tool: "SoftwareApplication", game: "VideoGame", video: "CreativeWorkSeries" };

function workEntity(work: Work) {
  const url = absoluteUrl(workPath(work));
  const repository = work.links.find(({ href }) =>
    href && Object.values(codeRepositories).includes(href),
  )?.href;

  return {
    "@type": workTypes[work.type],
    "@id": url + "#work",
    url,
    name: work.title,
    description: work.summary,
    image: work.images.map(absoluteUrl),
    creator: { "@id": personId },
    author: { "@id": personId },
    mainEntityOfPage: { "@id": url + "#webpage" },
    ...(repository && {
      subjectOf: {
        "@type": "SoftwareSourceCode",
        "@id": repository + "#source",
        codeRepository: repository,
      },
    }),
    ...(work.type === "game" && {
      gamePlatform: "Web browser",
      playMode: "https://schema.org/SinglePlayer",
      ...(work.playUrl && {
        potentialAction: { "@type": "PlayGameAction", target: absoluteUrl(work.playUrl) },
      }),
    }),
  };
}

export function homeJsonLd() {
  const list = itemList(absoluteUrl("/#featured-works"), "精选作品", works.filter((work) => work.featured).map(workItem));
  return graph({ ...website, mainEntity: { "@id": list["@id"] } }, person, list);
}

export function aboutJsonLd() {
  const crumbs = breadcrumb(seoPages.about);
  const page = {
    ...webPage(seoPages.about, "ProfilePage"),
    mainEntity: { "@id": personId },
    breadcrumb: { "@id": crumbs["@id"] },
  };
  return graph(website, person, page, crumbs);
}

export function worksJsonLd() {
  const crumbs = breadcrumb(seoPages.works);
  const list = itemList(absoluteUrl("/works/#all-works"), "全部作品", works.map(workItem));
  const page = {
    ...webPage(seoPages.works, "CollectionPage"),
    mainEntity: { "@id": list["@id"] },
    breadcrumb: { "@id": crumbs["@id"] },
  };
  return graph(website, person, page, list, crumbs);
}

export function workJsonLd(work: Work) {
  const details = { path: workPath(work), name: work.title, description: work.summary };
  const crumbs = breadcrumb(details, seoPages.works);
  const entity = workEntity(work);
  const page = {
    ...webPage(details),
    mainEntity: { "@id": entity["@id"] },
    breadcrumb: { "@id": crumbs["@id"] },
    relatedLink: work.links.flatMap(({ href }) => href?.startsWith("https://") ? [href] : []),
  };
  return graph(website, person, page, entity, crumbs);
}

export function blogJsonLd() {
  const crumbs = breadcrumb(seoPages.blog);
  const page = {
    ...webPage(seoPages.blog, "CollectionPage"),
    breadcrumb: { "@id": crumbs["@id"] },
  };
  return graph(website, person, page, crumbs);
}

export function postJsonLd(post: Post) {
  const { title, description, date, updated, category, tags } = post.data;
  const details = { path: postUrl(post), name: title, description };
  const crumbs = breadcrumb(details, seoPages.blog);
  const id = absoluteUrl(details.path) + "#article";
  const page = {
    ...webPage(details),
    mainEntity: { "@id": id },
    breadcrumb: { "@id": crumbs["@id"] },
  };
  return graph(website, person, page, {
    "@type": "BlogPosting",
    "@id": id,
    url: page.url,
    headline: title,
    description,
    datePublished: date,
    dateModified: updated ?? date,
    wordCount: reading(post).words,
    articleSection: category,
    keywords: tags,
    inLanguage: "zh-CN",
    author: { "@id": personId },
    publisher: { "@id": personId },
    mainEntityOfPage: { "@id": page["@id"] },
  }, crumbs);
}

export function playJsonLd() {
  const entries = gameList.map((item) => {
    const url = absoluteUrl(item.playUrl);
    return {
      name: item.title,
      url,
      item: {
        "@type": "VideoGame",
        "@id": url + "#game",
        url,
        name: item.title,
        description: item.summary,
        image: [absoluteUrl(item.cover)],
        creator: { "@id": personId },
        author: { "@id": personId },
        gamePlatform: "Web browser",
        playMode: "https://schema.org/SinglePlayer",
        potentialAction: { "@type": "PlayGameAction", target: url },
      },
    };
  });
  const list = itemList(absoluteUrl("/play/#games"), "浏览器小游戏", entries);
  const page = { ...webPage(seoPages.play), mainEntity: { "@id": list["@id"] } };
  return graph(website, person, page, list);
}

export function notFoundJsonLd() {
  return graph(website, person, webPage(seoPages.notFound));
}
