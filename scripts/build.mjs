// Build: content.js + src/pages/*.mjs → dist/
//
//   1. Load content.js and compute derived values (date range, map links…)
//   2. Warn about any [PLACEHOLDER] text still left in content.js
//   3. Copy src/static/ (CSS, JS, _headers, icons) and images/ into dist/
//   4. Render each page module in src/pages/ to dist/<name>.html
//
// No dependencies: Node's standard library only.

import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import content from "../content.js";
import { derive, findPlaceholders } from "./lib/content-helpers.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const strict = process.argv.includes("--strict");

// images/manifest.json is written by the image script (npm run images) and
// records each image's size, so pages can set width/height and srcset.
const manifestPath = join(root, "images", "manifest.json");
const images = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, "utf8")) : {};

const site = { ...content, ...derive(content), images };

const missing = content.categories.filter((c) => !images[c.image]).map((c) => c.image);
if (missing.length) {
  console.warn(`\n⚠  No processed photo yet for: ${missing.join(", ")} (showing "photo coming soon")`);
}

// --- 2. Placeholder check -------------------------------------------------
const placeholders = findPlaceholders(content);
if (placeholders.length) {
  console.warn(`\n⚠  ${placeholders.length} placeholder(s) still in content.js:`);
  placeholders.forEach((p) => console.warn(`   • ${p}`));
  if (strict) {
    console.error("\n✖ --strict: refusing to build with placeholders.");
    process.exit(1);
  }
}

if (!site.saleEnded && site.endDate < new Date()) {
  console.warn("\n⚠  The sale end date has passed. Set saleEnded: true in content.js.");
}

// --- 3. Clean output and copy static assets -------------------------------
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(join(root, "src", "static"), dist, { recursive: true });
if (existsSync(join(root, "images"))) {
  await cp(join(root, "images"), join(dist, "images"), { recursive: true });
}

// --- 4. Render pages ------------------------------------------------------
const pagesDir = join(root, "src", "pages");
const pageFiles = (await readdir(pagesDir)).filter((f) => f.endsWith(".mjs"));

for (const file of pageFiles) {
  const { default: render } = await import(pathToFileURL(join(pagesDir, file)).href);
  const outName = file.replace(/\.mjs$/, ".html");
  await writeFile(join(dist, outName), String(render(site)));
  console.log(`✔ dist/${outName}`);
}

console.log("\nBuild complete.");
