// Photo pipeline: photos-original/ → images/
//
// For every photo in photos-original/:
//   1. Rotate it upright using its EXIF orientation (phones store photos
//      sideways and rely on this tag, which is about to be removed).
//   2. Resize to several widths (never enlarging a small photo).
//   3. Save each width as WebP (small, modern) and JPEG (universal fallback).
//   4. Strip ALL metadata: EXIF, GPS, camera model, timestamps, XMP, IPTC.
//      sharp drops metadata unless told to keep it (.keepMetadata(),
//      .keepExif(), .withMetadata()), and this script never does. scripts/check-images.mjs verifies this afterwards.
//   5. Record each photo's size in images/manifest.json for the build.
//
// Output names come from the original file name:
//   "Jewelry Case.JPG" → images/jewelry-case-480.webp, -480.jpg, -800.webp, …
// Use that name ("jewelry-case") as the "image" value in content.js.

import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const inputDir = join(root, "photos-original");
const outputDir = join(root, "images");

const WIDTHS = [480, 800, 1200];
const WEBP = { quality: 75, effort: 5 };
const JPEG = { quality: 78, mozjpeg: true, progressive: true };
const SUPPORTED = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"]);

const slugify = (name) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const files = existsSync(inputDir) ? await readdir(inputDir) : [];
const heic = files.filter((f) => /\.(heic|heif)$/i.test(f));
const photos = files.filter((f) => SUPPORTED.has(extname(f).toLowerCase()));

if (heic.length) {
  console.warn(
    `⚠  Skipping ${heic.length} HEIC photo(s): ${heic.join(", ")}\n` +
      "   Export them as JPEG first (iPhone: Settings → Camera → Formats → Most Compatible).",
  );
}

if (photos.length === 0) {
  // Don't wipe images/ on a machine that doesn't have the originals.
  console.error("✖ No photos found in photos-original/. Nothing to do; images/ left untouched.");
  process.exit(1);
}

// images/ is fully regenerated so removed photos don't linger.
await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });

const manifest = {};
const seen = new Map();

for (const file of photos.sort()) {
  const name = slugify(basename(file, extname(file)));
  if (seen.has(name)) {
    throw new Error(`"${file}" and "${seen.get(name)}" both become "${name}". Rename one.`);
  }
  seen.set(name, file);

  // .autoOrient() = apply the EXIF orientation to the pixels, then forget it.
  const path = join(inputDir, file);
  const source = sharp(path).autoOrient();
  const meta = await sharp(path).metadata();
  // Orientations 5–8 are rotated 90°, so width and height swap once upright.
  const originalWidth = (meta.orientation ?? 1) >= 5 ? meta.height : meta.width;

  // Widths no bigger than the original; if the photo is tiny, use its own width.
  let widths = WIDTHS.filter((w) => w <= originalWidth);
  if (widths.length === 0) widths = [originalWidth];

  let largest;
  for (const width of widths) {
    const resized = source.clone().resize({ width, withoutEnlargement: true });
    const webp = await resized.clone().webp(WEBP).toFile(join(outputDir, `${name}-${width}.webp`));
    await resized.clone().jpeg(JPEG).toFile(join(outputDir, `${name}-${width}.jpg`));
    largest = webp;
  }

  manifest[name] = { width: largest.width, height: largest.height, widths };
  console.log(`✔ ${file} → ${name} (${widths.join(", ")}px)`);
}

await writeFile(join(outputDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`\nProcessed ${photos.length} photo(s) into images/.`);
