#!/usr/bin/env node
/**
 * 快速创建一篇符合方案 1（文章独立目录 + 同目录配图）的新文章
 *
 * 用法：
 *   npm run new-post -- "文章标题" [分类]
 *   npm run new-post -- "AI 短片四个月复盘" "AI 与工程"
 */
import { access, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const title = process.argv[2]?.trim();
const category = process.argv[3]?.trim() || "随笔";

if (!title) {
  console.error('用法：npm run new-post -- "文章标题" [分类]');
  process.exit(2);
}

const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
// 统一使用北京时间 (+08:00)
const cst = new Date(now.getTime() + (now.getTimezoneOffset() + 480) * 60_000);
const year = String(cst.getFullYear());
const month = pad(cst.getMonth() + 1);
const day = pad(cst.getDate());
const time = `${pad(cst.getHours())}:${pad(cst.getMinutes())}:${pad(cst.getSeconds())}`;

const slug = title
  .replace(/[\\/:*?"<>|]/g, "-")
  .replace(/\s+/g, "-")
  .replace(/-+/g, "-")
  .replace(/^-|-$/g, "");

const folderName = `${year}-${month}-${day}-${slug}`;
const dir = join(ROOT, "src/content/blog", folderName);
const file = join(dir, "index.md");

try {
  await access(file);
  console.error(`文章已存在：${file}`);
  process.exit(1);
} catch {
  // 不存在，继续创建
}

await mkdir(dir, { recursive: true });
const content = `---
title: ${JSON.stringify(title)}
date: "${year}-${month}-${day}T${time}+08:00"
legacySlug: ${JSON.stringify(slug)}
legacyPath: ${JSON.stringify(`${year}/${month}/${day}/${slug}`)}
category: ${JSON.stringify(category)}
description: ""
tags: []
---
在这里写正文。配图直接放进当前文件夹，用 \`![图片说明](./example.png)\` 引用，发文章前跑一次 \`npm run optimize-images\` 自动压缩转 WebP。
`;

await writeFile(file, content, "utf8");
console.log(`已创建文章目录：src/content/blog/${folderName}/index.md`);
console.log(`配图直接放进：src/content/blog/${folderName}/`);
