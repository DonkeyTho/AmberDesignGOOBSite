// Link-preview image (Open Graph): 1200×630, the size Facebook, iMessage,
// WhatsApp and others expect. Built from content.js so the dates and
// address on the preview always match the site.
//
//   npm run og   → writes src/static/og-image.jpg and src/og-image.stamp.json
//
// The stamp records what the image says; the build warns when content.js
// no longer matches it, so a stale preview can't slip out.

import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import content from "../content.js";
import { derive } from "./lib/content-helpers.mjs";
import { escapeHtml } from "./lib/html.mjs";
import { ogStamp } from "./lib/og-stamp.mjs";
import { woffToTtf } from "./lib/woff-to-ttf.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

// The renderer needs a .ttf, so unpack the WOFF copy of Marcellus into a temp folder.
const tmp = await mkdtemp(join(tmpdir(), "og-"));
const fontfile = join(tmp, "Marcellus-Regular.ttf");
await writeFile(fontfile, woffToTtf(await readFile(join(root, "scripts", "assets", "marcellus-400.woff"))));

// Body text: the first of these that exists on the machine.
const SANS = "Segoe UI, Helvetica Neue, Arial, DejaVu Sans";
const site = { ...content, ...derive(content) };

const W = 1200;
const H = 630;
const PAD = 80;
const COLORS = ["#e8701a", "#f2a900", "#f2f27a", "#f7e01f", "#f2f27a", "#7a4a2a", "#f2a900", "#f2f27a", "#f7e01f", "#7a4a2a"];

// Background: ivory, tile strip, espresso band with gold rule at the bottom.
const tile = 40;
const gap = 8;
const tilesSvg = COLORS.map(
  (c, i) => `<rect x="${PAD + i * (tile + gap)}" y="${PAD}" width="${tile}" height="${tile}" rx="3" fill="${c}"/>`,
).join("");
const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#efe2cb"/><stop offset="1" stop-color="#f7f0e3"/>
  </linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  ${tilesSvg}
  <rect y="${H - 120}" width="${W}" height="120" fill="#2a1a10"/>
  <rect y="${H - 124}" width="${W}" height="4" fill="#c9962b"/>
</svg>`);

/** Render one line of text in Marcellus (or a system font) as a PNG layer. */
async function textLayer(text, { size, color, font = "Marcellus", spacing = 0, maxWidth = W - PAD * 2 }) {
  const markup = `<span foreground="${color}" letter_spacing="${spacing * 1024}">${escapeHtml(text)}</span>`;
  const input = { text: markup, font: `${font} ${size}`, rgba: true, dpi: 72, width: maxWidth };
  if (font === "Marcellus") input.fontfile = fontfile;
  return sharp({ text: input }).png().toBuffer();
}

// Stack the headline lines top-down, each placed below the previous one's
// measured height, so a longer business name or date range can't overlap.
const stack = [
  { text: "Going Out of Business Sale", size: 46, color: "#7a4a2a", gapAfter: 6 },
  { text: "EVERYTHING MUST GO", size: 84, color: "#1f1a17", spacing: 2, gapAfter: 26 },
  { text: site.business.name, size: 40, color: "#4a403a", spacing: 2, gapAfter: 8 },
  { text: site.dateRange, size: 40, color: "#1f1a17", font: `${SANS} Bold`, gapAfter: 0 },
];

const layers = [];
let y = PAD + tile + 28;
for (const { text, gapAfter, ...style } of stack) {
  const buf = await textLayer(text, style);
  layers.push({ y, buf });
  y += (await sharp(buf).metadata()).height + gapAfter;
}
if (y > H - 124) console.warn("⚠  Preview text runs into the bottom band; shorten the text.");

// Address centered vertically in the espresso band.
const address = await textLayer(site.addressLine, { size: 34, color: "#f7e7c6", font: SANS });
const addressHeight = (await sharp(address).metadata()).height;
layers.push({ y: H - 60 - Math.round(addressHeight / 2), buf: address });

await sharp(background)
  .composite(layers.map(({ y, buf }) => ({ input: buf, top: y, left: PAD })))
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile(join(root, "src", "static", "og-image.jpg"));

await rm(tmp, { recursive: true, force: true });
await writeFile(join(root, "src", "og-image.stamp.json"), JSON.stringify(ogStamp(site), null, 2) + "\n");
console.log("✔ src/static/og-image.jpg (1200×630)");
