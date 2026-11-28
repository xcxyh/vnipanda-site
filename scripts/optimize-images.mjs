#!/usr/bin/env node
/**
 * 默认图片压缩脚本（基于 Astro 内置 sharp，零额外依赖）
 *
 * 用法：
 *   npm run optimize-images                              # 压缩 src/content/blog/ 下所有文章图片（默认转 WebP 并同步改 Markdown 引用）
 *   npm run optimize-images -- src/content/blog/某文章    # 仅压缩指定文章目录
 *   npm run optimize-images -- --in-place public/images  # 保持原扩展名原地压缩（不改文件名）
 *   npm run optimize-images -- --dry-run                 # 仅预览，不写入文件
 *   npm run optimize-images -- --max-width 1400 --quality 80
 */
import { readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const RASTER_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp"]);

function parseArgs(argv) {
  const opts = {
    targets: [],
    inPlace: false,
    dryRun: false,
    maxWidth: 1600,
    quality: 82,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--in-place") opts.inPlace = true;
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--max-width") opts.maxWidth = Number(argv[++i]);
    else if (arg === "--quality") opts.quality = Number(argv[++i]);
    else if (arg === "-h" || arg === "--help") {
      console.log(`用法：
  npm run optimize-images                              # 扫描 src/content/blog，限制宽度并转 WebP，同步更新同目录 Markdown 引用
  npm run optimize-images -- <目录或文件...>            # 指定压缩目标
  npm run optimize-images -- --in-place <目录>          # 保持原格式原地压缩（不改扩展名）
  npm run optimize-images -- --max-width 1600 --quality 82 [--dry-run]`);
      process.exit(0);
    } else {
      opts.targets.push(arg);
    }
  }
  if (!Number.isFinite(opts.maxWidth) || opts.maxWidth < 200) {
    throw new Error("无效的 --max-width 参数");
  }
  if (!Number.isFinite(opts.quality) || opts.quality < 30 || opts.quality > 100) {
    throw new Error("无效的 --quality 参数（30-100）");
  }
  if (opts.targets.length === 0) opts.targets.push("src/content/blog");
  return opts;
}

async function collectFiles(entry) {
  const full = resolve(ROOT, entry);
  const info = await stat(full);
  if (info.isFile()) return [full];
  const out = [];
  for (const item of await readdir(full, { withFileTypes: true })) {
    if (item.name.startsWith(".")) continue;
    const child = join(full, item.name);
    if (item.isDirectory()) out.push(...(await collectFiles(child)));
    else out.push(child);
  }
  return out;
}

function fmtBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function rewriteSiblingMarkdown(dir, oldName, newName, dryRun) {
  let updated = 0;
  for (const item of await readdir(dir, { withFileTypes: true })) {
    if (!item.isFile() || !item.name.endsWith(".md")) continue;
    const mdPath = join(dir, item.name);
    const original = await readFile(mdPath, "utf8");
    const encodedOld = encodeURIComponent(oldName).replace(/%2F/g, "/");
    let next = original
      .replaceAll(`./${oldName}`, `./${newName}`)
      .replaceAll(`(${oldName})`, `(./${newName})`)
      .replaceAll(`./${encodedOld}`, `./${newName}`);
    if (next !== original) {
      updated++;
      if (!dryRun) await writeFile(mdPath, next, "utf8");
    }
  }
  return updated;
}

async function optimizeImage(file, opts) {
  const ext = extname(file).toLowerCase();
  if (!RASTER_EXTS.has(ext)) return null;

  const beforeBuf = await readFile(file);
  const beforeSize = beforeBuf.length;
  const img = sharp(beforeBuf, { failOn: "none" }).rotate();
  const meta = await img.metadata();
  const needsResize = Boolean(meta.width && meta.width > opts.maxWidth);
  const pipeline = needsResize
    ? img.resize({ width: opts.maxWidth, withoutEnlargement: true })
    : img;

  const convertToWebp = !opts.inPlace && ext !== ".webp";
  let outBuf;
  let targetPath = file;

  if (convertToWebp || ext === ".webp") {
    outBuf = await pipeline.webp({ quality: opts.quality, effort: 5 }).toBuffer();
    if (convertToWebp) {
      targetPath = file.slice(0, -ext.length) + ".webp";
    }
  } else if (ext === ".jpg" || ext === ".jpeg") {
    outBuf = await pipeline.jpeg({ quality: opts.quality, mozjpeg: true }).toBuffer();
  } else {
    outBuf = await pipeline.png({ compressionLevel: 9, palette: true, quality: opts.quality }).toBuffer();
  }

  // 若未缩放且转换后体积并未变小，跳过写入避免画质无谓损耗
  if (!needsResize && outBuf.length >= beforeSize) {
    return { skipped: true, beforeSize, afterSize: beforeSize, file };
  }

  if (!opts.dryRun) {
    await writeFile(targetPath, outBuf);
    if (targetPath !== file) {
      await rewriteSiblingMarkdown(dirname(file), basename(file), basename(targetPath), false);
      await unlink(file);
    }
  } else if (targetPath !== file) {
    await rewriteSiblingMarkdown(dirname(file), basename(file), basename(targetPath), true);
  }

  return {
    skipped: false,
    beforeSize,
    afterSize: outBuf.length,
    file,
    targetPath,
    resized: needsResize,
  };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const files = [];
  for (const target of opts.targets) {
    files.push(...(await collectFiles(target)));
  }
  const images = files.filter((file) => RASTER_EXTS.has(extname(file).toLowerCase()));
  if (images.length === 0) {
    console.log("未找到需要压缩的图片。");
    return;
  }

  let totalBefore = 0;
  let totalAfter = 0;
  let changedCount = 0;

  for (const file of images) {
    const res = await optimizeImage(file, opts);
    if (!res) continue;
    totalBefore += res.beforeSize;
    totalAfter += res.afterSize;
    if (!res.skipped) {
      changedCount++;
      const pct = (((res.beforeSize - res.afterSize) / res.beforeSize) * 100).toFixed(1);
      const fromRel = relative(ROOT, res.file);
      const toRel = relative(ROOT, res.targetPath);
      const arrow = fromRel === toRel ? fromRel : `${fromRel} -> ${basename(toRel)}`;
      console.log(
        `${opts.dryRun ? "[预览] " : ""}${arrow}: ${fmtBytes(res.beforeSize)} -> ${fmtBytes(res.afterSize)} (-${pct}%)`,
      );
    }
  }

  const saved = totalBefore - totalAfter;
  const savedPct = totalBefore > 0 ? ((saved / totalBefore) * 100).toFixed(1) : "0.0";
  console.log(
    `\n完成：扫描 ${images.length} 张图片，优化 ${changedCount} 张；总计 ${fmtBytes(totalBefore)} -> ${fmtBytes(totalAfter)}（节省 ${fmtBytes(saved)} / ${savedPct}%）。`,
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
