// Responsive <picture>: WebP for modern browsers, JPEG fallback for the rest.
//
// Reads sizes from images/manifest.json (written by `npm run images`):
//   { "photo-name": { "width": 1200, "height": 900, "widths": [480, 800, 1200] } }
// and expects files named images/photo-name-480.webp, images/photo-name-480.jpg, ...
//
// width/height on <img> let the browser reserve space before the photo
// downloads, so the page doesn't jump around (no layout shift).
import { html } from "../../scripts/lib/html.mjs";

const srcset = (name, widths, ext) =>
  widths.map((w) => `/images/${name}-${w}.${ext} ${w}w`).join(", ");

export function picture(site, { name, alt, sizes }) {
  const meta = site.images[name];

  if (!meta) {
    return html`<div class="photo-placeholder" role="img" aria-label="${alt}">
      <span aria-hidden="true">Photo coming soon</span>
    </div>`;
  }

  const largest = Math.max(...meta.widths);
  const fallback = Math.min(...meta.widths.filter((w) => w >= 800), largest);

  // The link opens the full-size photo; the lightbox script (if loaded)
  // upgrades it to an in-page viewer. Without JavaScript it still works.
  return html`<a class="photo-link" href="/images/${name}-${largest}.jpg" data-lightbox>
    <picture>
      <source type="image/webp" srcset="${srcset(name, meta.widths, "webp")}" sizes="${sizes}">
      <img src="/images/${name}-${fallback}.jpg"
           srcset="${srcset(name, meta.widths, "jpg")}" sizes="${sizes}"
           width="${meta.width}" height="${meta.height}"
           alt="${alt}" loading="lazy" decoding="async">
    </picture>
  </a>`;
}
