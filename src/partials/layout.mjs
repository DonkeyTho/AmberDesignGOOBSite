// Shared <head> and page shell used by every page.
import { html } from "../../scripts/lib/html.mjs";

export function layout(site, { title, description, path = "/", body }) {
  const url = `${site.siteUrl}${path}`;
  return html`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#7A4A2A">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/css/main.css">
</head>
<body>
${body}
</body>
</html>
`;
}
