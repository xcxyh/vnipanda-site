import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
async function built(path) {
  const file = join("dist", path);
  const info = await stat(file);
  assert(info.isFile() && info.size > 0, "缺失或空文件：" + file);
}

for (const page of [
  "index.html",
  "works/index.html",
  "play/index.html",
  "blog/index.html",
  "about/index.html",
  "rss.xml",
  "404.html",
  "img/WeChat.jpg",
  "sitemap-index.xml",
])
  await built(page);

const source = "src/content/blog";
const articles = (await readdir(source)).filter((name) => name.endsWith(".md"));
const paths = new Set();
for (const file of articles) {
  const md = await readFile(join(source, file), "utf8");
  const match = md
    .split(/^---\s*$/m)[1]
    ?.match(/^legacyPath:\s*("(?:[^"\\]|\\.)*")\s*$/m);
  assert(match, "缺少 legacyPath：" + file);
  const path = JSON.parse(match[1]);
  assert.match(path, /^\d{4}\/\d{2}\/\d{2}\/[^/]+$/);
  assert(!paths.has(path), "重复路径：" + path);
  paths.add(path);
  await built(join(path, "index.html"));
}
assert.equal(paths.size, 31, "历史文章数量异常");

const works = await readFile("src/data/works.ts", "utf8");
const images = new Set(works.match(/\/images\/works\/[^'"\s]+/g));
assert(images.size > 0, "找不到作品图片引用");
for (const image of images) await built(image);

const game = "play/chroma-vortex";
for (const path of [
  "index.html",
  "js/game.js",
  "css/game.css",
  "assets/oil-dollop.css",
])
  await built(join(game, path));
async function verifyGame(dir) {
  for (const item of await readdir(join("public", dir), {
    withFileTypes: true,
  })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) await verifyGame(path);
    else {
      await built(path);
      const [original, output] = await Promise.all(
        ["public", "dist"].map((root) => readFile(join(root, path))),
      );
      assert(original.equals(output), "游戏文件内容不符：" + path);
    }
  }
}
await verifyGame(game);
console.log(
  `核心路由、${paths.size} 篇历史文章、${images.size} 张作品图片与完整小游戏均已通过校验。`,
);
