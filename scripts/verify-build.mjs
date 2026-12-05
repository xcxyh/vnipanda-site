import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
async function built(path) {
  const file = join("dist", path);
  const info = await stat(file);
  assert(info.isFile() && info.size > 0, "缺失或空文件：" + file);
}

const publicPages = ["index.html", "works/index.html", "about/index.html"];
const games = ["play/quan-jiao-jin-qu", "play/quan-ji-shang-qu", "play/quan-chuan-qi-lai"];
for (const page of [
  ...publicPages,
  "play/index.html",
  "blog/index.html",
  "rss.xml",
  "404.html",
  "favicon.svg",
  "img/WeChat.jpg",
  "img/qr-douyin.jpg",
  "img/qr-channels.jpg",
  "img/qr-xiaohongshu.jpg",
  "sitemap-index.xml",
  "robots.txt",
  "llms.txt",
  "llms-full.txt",
])
  await built(page);

const siteUrl = "https://vnipanda.xyz";
const [robots, llms, llmsFull, sitemapIndex] = await Promise.all(
  ["robots.txt", "llms.txt", "llms-full.txt", "sitemap-index.xml"].map((file) =>
    readFile(join("dist", file), "utf8"),
  ),
);
assert(robots.includes(`Sitemap: ${siteUrl}/sitemap-index.xml`), "robots.txt 缺少 Sitemap 声明");
const crawlerGroups = robots.trim().split(/\r?\n\s*\r?\n/);
for (const agent of [
  "*", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot",
  "GPTBot", "ClaudeBot", "Google-Extended", "Bytespider",
]) {
  const rules = crawlerGroups.find((group) => group.split(/\r?\n/).includes(`User-agent: ${agent}`))
    ?.split(/\r?\n/);
  assert(rules?.includes("Allow: /"), `robots.txt 未放行 ${agent}`);
  for (const game of games) {
    assert(rules.includes(`Disallow: /${game}/`), `robots.txt 未对 ${agent} 排除 /${game}/`);
  }
}

for (const [file, content] of [["llms.txt", llms], ["llms-full.txt", llmsFull]]) {
  assert.match(content, /^# 皮克Pixel/m, `${file} 缺少站点标题`);
  assert(content.includes(siteUrl + "/"), `${file} 缺少站点 URL`);
}
assert(llms.includes(siteUrl + "/llms-full.txt"), "llms.txt 缺少全文链接");
assert(llmsFull.includes("#### 原始 Markdown 正文"), "llms-full.txt 缺少文章正文");

const sitemapFiles = [...sitemapIndex.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname.slice(1));
assert(sitemapFiles.length > 0, "Sitemap 索引没有指向任何页面清单");
const sitemaps = await Promise.all(sitemapFiles.map((file) => readFile(join("dist", file), "utf8")));
const sitemapPaths = new Set(sitemaps.flatMap((xml) =>
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname),
));
assert(sitemapPaths.has("/play/"), "Sitemap 缺少试玩室");
for (const path of sitemapPaths) {
  assert(!/^\/404(?:\.html)?\/?$/.test(path), "Sitemap 包含 404：" + path);
  assert(games.every((game) => path !== "/" + game && !path.startsWith(`/${game}/`)),
    "Sitemap 包含游戏内部路径：" + path);
}

async function verifySeo(page, expectedTypes) {
  const html = await readFile(join("dist", page), "utf8");
  const head = html.match(/<head>([\s\S]*?)<\/head>/i)?.[1];
  assert(head, "缺少 head：" + page);
  assert.match(head, /<meta property="og:title" content="[^"]+"/, "缺少 og:title：" + page);
  assert.match(head, /<meta property="og:url" content="https:\/\/vnipanda\.xyz\/[^"]*"/, "缺少 og:url：" + page);
  assert.match(head, /<link rel="alternate" type="text\/plain" title="LLMs\.txt" href="\/llms\.txt"/,
    "缺少 llms.txt alternate 链接：" + page);
  const scripts = [...head.matchAll(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert(scripts.length > 0, "缺少 JSON-LD：" + page);
  const types = new Set();
  for (const [, script] of scripts) {
    let data;
    assert.doesNotThrow(() => { data = JSON.parse(script); }, "JSON-LD 无法解析：" + page);
    assert.equal(data?.["@context"], "https://schema.org", "JSON-LD 上下文无效：" + page);
    assert(Array.isArray(data["@graph"]), "缺少 JSON-LD 图谱：" + page);
    for (const node of data["@graph"]) types.add(node["@type"]);
  }
  for (const type of expectedTypes) assert(types.has(type), `缺少 ${type} JSON-LD：${page}`);
  return head;
}

for (const [page, types] of [
  ["index.html", ["WebSite", "Person", "ItemList"]],
  ["about/index.html", ["ProfilePage", "Person", "BreadcrumbList"]],
  ["works/index.html", ["CollectionPage", "ItemList", "BreadcrumbList"]],
  ["works/codin/index.html", ["SoftwareApplication", "BreadcrumbList"]],
  ["works/mini-games/index.html", ["VideoGame", "BreadcrumbList"]],
  ["works/revive/index.html", ["CreativeWorkSeries", "BreadcrumbList"]],
  ["blog/index.html", ["CollectionPage", "BreadcrumbList"]],
  ["play/index.html", ["WebPage", "ItemList"]],
]) await verifySeo(page, types);

const notFoundHead = await verifySeo("404.html", ["WebPage"]);
assert.match(notFoundHead, /<meta name="robots" content="noindex, nofollow"/, "404.html 缺少 noindex");

for (const page of publicPages) {
  const html = await readFile(join("dist", page), "utf8");
  assert.doesNotMatch(html, /douyin\.com\/search|fangdai-tracker|Chroma Vortex/i, "存在废弃的作品或平台入口：" + page);
}

for (const [path, size] of [
  ["favicon-32x32.png", 32],
  ["apple-touch-icon.png", 180],
  ["img/icon.png", 256],
]) {
  await built(path);
  const png = await readFile(join("dist", path));
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "图标不是 PNG：" + path);
  assert.equal(png.toString("ascii", 12, 16), "IHDR", "图标缺少 PNG 文件头：" + path);
  assert.equal(png.readUInt32BE(16), size, "图标宽度不符：" + path);
  assert.equal(png.readUInt32BE(20), size, "图标高度不符：" + path);
}

async function collectMarkdown(dir) {
  const results = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, item.name);
    if (item.isDirectory()) results.push(...(await collectMarkdown(full)));
    else if (item.isFile() && item.name.endsWith(".md")) results.push(full);
  }
  return results;
}

const source = "src/content/blog";
const articles = await collectMarkdown(source);
const paths = new Set();
let blogImageRefs = 0;
for (const file of articles) {
  const md = await readFile(file, "utf8");
  const match = md
    .split(/^---\s*$/m)[1]
    ?.match(/^legacyPath:\s*("(?:[^"\\]|\\.)*")\s*$/m);
  assert(match, "缺少 legacyPath：" + file);
  const path = JSON.parse(match[1]);
  assert.match(path, /^\d{4}\/\d{2}\/\d{2}\/[^/]+$/);
  assert(!paths.has(path), "重复路径：" + path);
  paths.add(path);
  await built(join(path, "index.html"));
  await verifySeo(join(path, "index.html"), ["BlogPosting", "BreadcrumbList"]);
  const url = new URL(`/${path}/`, siteUrl);
  assert(sitemapPaths.has(url.pathname), "Sitemap 缺少文章永久链接：" + path);
  assert(llms.includes(url.href) && llmsFull.includes(url.href), "LLM 索引或全文缺少文章永久链接：" + path);

  for (const [, rawTarget] of md.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = rawTarget.trim();
    assert(!target.includes("raw.githubusercontent.com"), `仍含外链图床：${file} -> ${target}`);
    assert(!target.includes("cdn.jsdelivr.net"), `仍含外链图床：${file} -> ${target}`);
    if (target.startsWith("./") || target.startsWith("../")) {
      const localImg = join(dirname(file), decodeURIComponent(target));
      const info = await stat(localImg);
      assert(info.isFile() && info.size > 0, `缺失文章配图：${file} -> ${target}`);
      blogImageRefs++;
    }
  }
}
assert(paths.size >= 31, "历史文章数量异常（不能少于 31 篇）");
assert(blogImageRefs >= 150, "文章本地配图数量异常");

const works = await readFile("src/data/works.ts", "utf8");
const workIds = Array.from(works.matchAll(/^\s+id: "([^"]+)",$/gm), ([, id]) => id);
assert.deepEqual(workIds, ["revive", "mini-games", "codin", "absurd", "pipeline", "gallery"], "作品列表与顺序异常");
for (const id of workIds) {
  await built(join("works", id, "index.html"));
  const url = `${siteUrl}/works/${id}/`;
  assert(llms.includes(url) && llmsFull.includes(url), "LLM 索引或全文缺少作品链接：" + id);
}

const images = new Set(works.match(/\/images\/works\/[^'"\s]+/g));
assert(images.size > 0, "找不到作品图片引用");
for (const image of images) await built(image);

async function verifyGame(dir) {
  const originalItems = await readdir(join("public", dir), { withFileTypes: true });
  const outputNames = await readdir(join("dist", dir));
  assert.deepEqual(outputNames.sort(), originalItems.map(item => item.name).sort(), "游戏文件列表不符：" + dir);
  for (const item of originalItems) {
    const path = join(dir, item.name);
    if (item.isDirectory()) await verifyGame(path);
    else {
      const [original, output] = await Promise.all(
        ["public", "dist"].map((root) => readFile(join(root, path))),
      );
      assert(original.equals(output), "游戏文件内容不符：" + path);
    }
  }
}

for (const game of games) {
  await built(join(game, "index.html"));
  await verifyGame(game);
}

console.log(
  `核心路由、SEO 元数据、robots.txt、Sitemap、LLM 文本端点、${workIds.length} 件作品、${paths.size} 篇历史文章（${blogImageRefs} 张本地配图）、${images.size} 张作品图片、站点图标与 ${games.length} 款小游戏均已通过校验。`,
);
