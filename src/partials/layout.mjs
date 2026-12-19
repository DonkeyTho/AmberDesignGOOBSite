// Shared <head> and page shell used by every page.
import { html } from "../../scripts/lib/html.mjs";

/** Open Graph + Twitter tags: control how the link looks when texted or shared. */
function socialTags(site, { title, description, url }) {
  const image = `${site.siteUrl}/og-image.jpg`;
  const imageAlt = `${site.business.name} going-out-of-business sale, ${site.dateRange}`;
  return html`
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${site.business.name}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${imageAlt}">
  <meta property="og:locale" content="en_US">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${image}">
  <meta name="twitter:image:alt" content="${imageAlt}">`;
}

export function layout(site, { title, description, path = "/", body, bodyClass = "", robots, social = true }) {
  const url = `${site.siteUrl}${path}`;
  return html`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  ${robots && html`<meta name="robots" content="${robots}">`}
  ${social && html`<link rel="canonical" href="${url}">`}
  <meta name="theme-color" content="#2a1a10">
  <meta name="color-scheme" content="light">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <!-- Start downloading the heading font right away instead of waiting for
       the CSS to be parsed. crossorigin is required for font preloads. -->
  <link rel="preload" href="/fonts/marcellus-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/main.css">
  ${social && socialTags(site, { title, description, url })}
</head>
<body${bodyClass && html` class="${bodyClass}"`}>
  <a class="skip-link" href="#main">Skip to main content</a>
${body}
</body>
</html>
`;
}
