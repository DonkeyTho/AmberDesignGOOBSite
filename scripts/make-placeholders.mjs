// Generates placeholder "phone photos" in photos-original/ so the site has
// images before the real ones are taken.
//
// Each placeholder deliberately includes fake EXIF data (camera model and a
// GPS location in the middle of the Atlantic Ocean), so running
// `npm run images` then `npm run check:images` proves the pipeline really
// strips location data.
//
// Run: npm run placeholders   (safe: never overwrites an existing file)

import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const dir = fileURLToPath(new URL("../photos-original/", import.meta.url));
await mkdir(dir, { recursive: true });

const PLACEHOLDERS = [
  { name: "placeholder-jewelry", label: "Amber Jewelry", bg: "#f2a900" },
  { name: "placeholder-stones", label: "Loose Amber & Stones", bg: "#e8701a" },
  { name: "placeholder-gifts", label: "Gifts & Décor", bg: "#f7e01f" },
  { name: "placeholder-fixtures", label: "Display Cases", bg: "#c98b5a" },
];

const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

for (const { name, label, bg } of PLACEHOLDERS) {
  const out = join(dir, `${name}.jpg`);
  if (existsSync(out)) {
    console.log(`• ${name}.jpg already exists, skipped`);
    continue;
  }

  // 1600×1200 (4:3), like a typical phone photo.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200">
    <rect width="1600" height="1200" fill="${bg}"/>
    <g fill="#ffffff" opacity="0.35">
      <circle cx="300" cy="300" r="180"/><circle cx="1300" cy="900" r="240"/>
      <circle cx="1250" cy="250" r="110"/><circle cx="420" cy="950" r="130"/>
    </g>
    <text x="800" y="580" font-family="Arial, sans-serif" font-size="96" font-weight="700"
          text-anchor="middle" fill="#1f1a17">${escapeXml(label)}</text>
    <text x="800" y="700" font-family="Arial, sans-serif" font-size="56"
          text-anchor="middle" fill="#1f1a17">Placeholder photo</text>
  </svg>`;

  await sharp(Buffer.from(svg))
    .jpeg({ quality: 90 })
    .withExif({
      IFD0: { Make: "PlaceholderPhone", Model: "Test Model 1", Software: "make-placeholders" },
      // IFD3 is the GPS block. 30°N 40°W: open ocean, clearly fake.
      IFD3: {
        GPSLatitudeRef: "N",
        GPSLatitude: "30/1 0/1 0/1",
        GPSLongitudeRef: "W",
        GPSLongitude: "40/1 0/1 0/1",
      },
    })
    .toFile(out);

  console.log(`✔ photos-original/${name}.jpg (with fake GPS for testing)`);
}
