// Optimér hero-art til web: resize til 1920px bred, eksportér som WebP + JPEG.
// Kør: node scripts/optimize-hero.mjs

import sharp from "sharp";
import { statSync } from "node:fs";
import { resolve } from "node:path";

const ASSETS = resolve(process.cwd(), "assets");
const MAX_WIDTH = 1920;

const sources = [
  { in: "hero.png", outBase: "hero" },
  { in: "hero-alt.png", outBase: "hero-alt" },
];

const kb = (bytes) => (bytes / 1024).toFixed(1) + " KB";
const mb = (bytes) => (bytes / 1024 / 1024).toFixed(2) + " MB";

for (const src of sources) {
  const inPath = resolve(ASSETS, src.in);
  const origSize = statSync(inPath).size;
  const img = sharp(inPath);
  const meta = await img.metadata();

  const resized = img.resize({
    width: Math.min(meta.width, MAX_WIDTH),
    withoutEnlargement: true,
  });

  const webpPath = resolve(ASSETS, `${src.outBase}.webp`);
  const jpgPath = resolve(ASSETS, `${src.outBase}.jpg`);

  await resized
    .clone()
    .webp({ quality: 82, effort: 6 })
    .toFile(webpPath);

  await resized
    .clone()
    .jpeg({ quality: 85, mozjpeg: true, progressive: true })
    .toFile(jpgPath);

  const webpSize = statSync(webpPath).size;
  const jpgSize = statSync(jpgPath).size;

  console.log(`\n${src.in}`);
  console.log(`  original: ${meta.width}x${meta.height}, ${mb(origSize)}`);
  console.log(`  → ${src.outBase}.webp  ${kb(webpSize)}  (${((1 - webpSize / origSize) * 100).toFixed(0)}% mindre)`);
  console.log(`  → ${src.outBase}.jpg   ${kb(jpgSize)}   (${((1 - jpgSize / origSize) * 100).toFixed(0)}% mindre)`);
}

console.log("\nDone.");
