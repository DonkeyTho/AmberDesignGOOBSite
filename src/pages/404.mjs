// Not-found page. Cloudflare Pages serves dist/404.html for unknown paths.
// Without this file, Pages assumes a single-page app and returns the
// homepage (with status 200) for every URL, even typos.
import { html } from "../../scripts/lib/html.mjs";
import { layout } from "../partials/layout.mjs";
import { tiles } from "../partials/tiles.mjs";

export default function render404(site) {
  const body = html`
  <main id="main" class="not-found">
    <div class="container container--narrow">
      ${tiles("tiles--hero")}
      <h1>Page not found</h1>
      <p>That page doesn&rsquo;t exist, but the sale does.</p>
      <div class="actions">
        <a class="button button--primary" href="/">See the sale details</a>
        <a class="button button--secondary" href="${site.telUrl}">Call ${site.phone.display}</a>
      </div>
    </div>
  </main>`;

  return layout(site, {
    title: `Page not found | ${site.business.name}`,
    description: `${site.business.name} going-out-of-business sale.`,
    path: "/404",
    robots: "noindex",
    social: false,
    body,
  });
}
