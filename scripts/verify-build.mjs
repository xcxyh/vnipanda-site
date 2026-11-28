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
])
  await built(page);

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
assert.deepEqual(workIds, ["revive", "cream", "codin", "absurd", "phonecase", "pipeline", "gallery"], "作品列表与顺序异常");
for (const id of workIds) await built(join("works", id, "index.html"));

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

const games = ["play/quan-jiao-jin-qu", "play/quan-ji-shang-qu"];
for (const game of games) {
  await built(join(game, "index.html"));
  await verifyGame(game);
}

console.log(
  `核心路由、${workIds.length} 件作品、${paths.size} 篇历史文章（${blogImageRefs} 张本地配图）、${images.size} 张作品图片、站点图标与 ${games.length} 款小游戏均已通过校验。`,
);
