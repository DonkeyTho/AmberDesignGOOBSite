// Shared <head> and page shell used by every page.
import { html } from "../../scripts/lib/html.mjs";

export function layout(site, { title, description, path = "/", body, bodyClass = "" }) {
  const url = `${site.siteUrl}${path}`;
  return html`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#2a1a10">
  <meta name="color-scheme" content="light">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <!-- Start downloading the heading font right away instead of waiting for
       the CSS to be parsed. crossorigin is required for font preloads. -->
  <link rel="preload" href="/fonts/marcellus-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/main.css">
</head>
<body${bodyClass && html` class="${bodyClass}"`}>
  <a class="skip-link" href="#main">Skip to sale details</a>
${body}
</body>
</html>
`;
}
