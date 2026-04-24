// Byg komplet asset-pakke til web:
//  - hero.webp / hero.jpg (primær, 1920px)
//  - hero-alt.webp / hero-alt.jpg (backup)
//  - og-image.jpg (1200x630, til Open Graph / Twitter Card)
//  - favicon-32.png, favicon-192.png, apple-touch-icon.png (180x180)
//  - palette.json (dominerende hex-koder ekstraheret fra hero)
//
// Kør: node scripts/build-assets.mjs

import sharp from "sharp";
import { statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ASSETS = resolve(process.cwd(), "assets");
const HERO_SRC = resolve(ASSETS, "drafts", "dan_muttley_Top-down_pixel_art_key_visual_for_an_indie_game_cal_d544d56b-6ed4-4958-85cd-fe338db15307.png");
const ALT_SRC = resolve(ASSETS, "drafts", "dan_muttley_Top-down_pixel_art_key_visual_for_an_indie_game_c_9c1030fc-0983-4d44-bcc4-8a89cabfe95a_0.png");

const kb = (b) => (b / 1024).toFixed(1) + " KB";

async function writeHero(srcPath, baseName, maxWidth = 1920) {
  const img = sharp(srcPath);
  const meta = await img.metadata();
  const resized = img.resize({ width: Math.min(meta.width, maxWidth), withoutEnlargement: true });

  const webp = resolve(ASSETS, `${baseName}.webp`);
  const jpg = resolve(ASSETS, `${baseName}.jpg`);

  await resized.clone().webp({ quality: 82, effort: 6 }).toFile(webp);
  await resized.clone().jpeg({ quality: 85, mozjpeg: true, progressive: true }).toFile(jpg);

  console.log(`  ${baseName}.webp  ${kb(statSync(webp).size)}`);
  console.log(`  ${baseName}.jpg   ${kb(statSync(jpg).size)}`);
}

async function writeOgImage(srcPath) {
  // Open Graph kræver 1200x630 ideelt. Beskær intelligent i midten-venstre
  // hvor muzzle flash-kompositionen er.
  const out = resolve(ASSETS, "og-image.jpg");
  await sharp(srcPath)
    .resize({ width: 1200, height: 630, fit: "cover", position: "left" })
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile(out);
  console.log(`  og-image.jpg     ${kb(statSync(out).size)}`);
}

async function writeFavicons(srcPath) {
  const sizes = [
    { name: "favicon-32.png", size: 32 },
    { name: "favicon-192.png", size: 192 },
    { name: "apple-touch-icon.png", size: 180 },
  ];
  const meta = await sharp(srcPath).metadata();
  // Beskær kvadrat centreret på nederste-venstre muzzle flash-region
  const cropSize = Math.min(meta.height, 1200);
  const left = Math.floor(meta.width * 0.1);
  const top = meta.height - cropSize;
  for (const { name, size } of sizes) {
    const out = resolve(ASSETS, name);
    await sharp(srcPath)
      .extract({ left, top, width: cropSize, height: cropSize })
      .resize({ width: size, height: size, fit: "cover", kernel: "nearest" })
      .png({ compressionLevel: 9 })
      .toFile(out);
    console.log(`  ${name.padEnd(22)} ${kb(statSync(out).size)}`);
  }
}

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("");
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (max === g) h = ((b - r) / d + 2);
    else h = ((r - g) / d + 4);
    h *= 60;
  }
  return [h, s * 100, l * 100];
}

async function extractPalette(srcPath) {
  const small = await sharp(srcPath)
    .resize({ width: 200, height: 112, fit: "inside" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const counts = new Map();
  for (let i = 0; i < small.data.length; i += small.info.channels) {
    const r = small.data[i], g = small.data[i + 1], b = small.data[i + 2];
    const key = `${r >> 4 << 4},${g >> 4 << 4},${b >> 4 << 4}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const total = small.info.width * small.info.height;
  const all = [...counts.entries()].map(([key, count]) => {
    const [r, g, b] = key.split(",").map(Number);
    const [h, s, l] = rgbToHsl(r, g, b);
    return {
      hex: rgbToHex(r, g, b),
      rgb: [r, g, b],
      hsl: [Math.round(h), Math.round(s), Math.round(l)],
      frequency: count / total,
    };
  });

  const dominant = [...all].sort((a, b) => b.frequency - a.frequency).slice(0, 6);

  // Accent = høj saturation + ikke for mørk, ikke for lys; ignorer frekvens
  const accents = all
    .filter((c) => c.hsl[1] > 55 && c.hsl[2] > 25 && c.hsl[2] < 75)
    .sort((a, b) => b.hsl[1] - a.hsl[1])
    .slice(0, 5);

  // Ember = lysere hot orange, rust = mørkere red. Sortér efter lightness.
  const warmAccents = [...accents].sort((a, b) => b.hsl[2] - a.hsl[2]);
  const ember = warmAccents[0]?.hex ?? "#FF6A2B";
  const rust = warmAccents[warmAccents.length - 1]?.hex ?? "#C8472B";

  const fmt = (arr) => arr.map((c) => ({
    hex: c.hex,
    rgb: c.rgb,
    hsl: c.hsl,
    frequency: (c.frequency * 100).toFixed(1) + "%",
  }));

  const palette = {
    source: "hero image (primary)",
    dominant: fmt(dominant),
    accents: fmt(accents),
    suggested_css_vars: {
      "--bg-deep": dominant[0]?.hex ?? "#0E1316",
      "--bg-panel": dominant.find((c, i) => i > 0 && c.hex !== dominant[0].hex.slice(0, 5))?.hex ?? "#1A2228",
      "--text-body": "#E8E4D8",
      "--accent-ember": ember,
      "--accent-rust": rust,
      "--accent-teal": dominant.find((c) => c.hsl[0] >= 150 && c.hsl[0] <= 210)?.hex ?? "#4A6E74",
    },
  };

  const out = resolve(ASSETS, "palette.json");
  writeFileSync(out, JSON.stringify(palette, null, 2));
  console.log(`  palette.json     ${kb(statSync(out).size)}`);
  return palette;
}

console.log("Hero variants:");
await writeHero(HERO_SRC, "hero");
await writeHero(ALT_SRC, "hero-alt");

console.log("\nSocial preview:");
await writeOgImage(HERO_SRC);

console.log("\nFavicons:");
await writeFavicons(HERO_SRC);

console.log("\nPalette extraction:");
const palette = await extractPalette(HERO_SRC);
console.log("  Dominant:");
palette.dominant.forEach((p) => console.log(`    ${p.hex}  ${p.frequency.padStart(6)}`));
console.log("  Accents:");
palette.accents.forEach((p) => console.log(`    ${p.hex}  hsl ${p.hsl.join(",")}`));
console.log("  Suggested CSS vars:");
Object.entries(palette.suggested_css_vars).forEach(([k, v]) => console.log(`    ${k.padEnd(18)} ${v}`));

console.log("\nDone.");
