// Privacy check: fail if ANY image that will be published still carries
// GPS coordinates or other embedded metadata.
//
//   npm run check:images            → checks images/ (what gets deployed)
//   node scripts/check-images.mjs DIR → checks another folder
//
// Two independent checks, so one library's blind spot can't hide a leak:
//   • exifr parses EXIF/XMP and reports GPS latitude/longitude.
//   • sharp reports whether any EXIF, XMP or IPTC block exists at all.
// Runs in CI on every push, so a leaked location fails the build.

import { readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import exifr from "exifr";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const dir = resolve(process.argv[2] ?? join(root, "images"));
const IMAGE = /\.(jpe?g|png|webp|tiff?|avif)$/i;

if (!existsSync(dir)) {
  console.log(`No ${dir} folder; nothing to check.`);
  process.exit(0);
}

const files = (await readdir(dir, { recursive: true })).filter((f) => IMAGE.test(f));
const problems = [];

for (const file of files) {
  const path = join(dir, file);

  const gps = await exifr.gps(path).catch(() => undefined);
  if (gps && (gps.latitude !== undefined || gps.longitude !== undefined)) {
    problems.push(`${file}: GPS location ${gps.latitude}, ${gps.longitude}`);
    continue;
  }

  const { exif, xmp, iptc } = await sharp(path).metadata();
  const blocks = [exif && "EXIF", xmp && "XMP", iptc && "IPTC"].filter(Boolean);
  if (blocks.length) problems.push(`${file}: contains ${blocks.join(" + ")} metadata`);
}

if (problems.length) {
  console.error(`✖ ${problems.length} image(s) still contain metadata:`);
  problems.forEach((p) => console.error(`   • ${p}`));
  console.error("\nRe-run `npm run images` and do not copy photos into images/ by hand.");
  process.exit(1);
}

console.log(`✔ ${files.length} image(s) checked: no GPS or other metadata found.`);
