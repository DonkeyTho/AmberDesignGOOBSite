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
  <meta name="theme-color" content="#7a4a2a">
  <meta name="color-scheme" content="light">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/css/main.css">
</head>
<body${bodyClass && html` class="${bodyClass}"`}>
  <a class="skip-link" href="#main">Skip to sale details</a>
${body}
</body>
</html>
`;
}
