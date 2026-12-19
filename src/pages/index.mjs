// The main sale page. Every value comes from content.js via `site`.
// (Skeleton for now: the remaining sections arrive in the next step.)
import { html } from "../../scripts/lib/html.mjs";
import { layout } from "../partials/layout.mjs";

export default function renderIndex(site) {
  const name = site.business.name;

  const body = html`
  ${site.saleEnded && html`
  <div class="ended-banner" role="status">
    <p>${site.endedMessage}</p>
  </div>`}
  <header class="hero">
    <p class="hero__brand">${name}</p>
    <h1 class="hero__title">
      Going Out of Business Sale
      <span class="hero__shout">Everything Must Go</span>
    </h1>
    <p class="hero__dates">${site.dateRange}</p>
    ${!site.saleEnded && html`
    <div class="hero__actions">
      <a class="button button--primary" href="${site.telUrl}">Call ${site.phone.display}</a>
      <a class="button button--secondary" href="${site.googleMapsUrl}">Get directions</a>
    </div>`}
  </header>
  <main id="main">
  </main>`;

  return layout(site, {
    title: `${name}: Going Out of Business Sale, ${site.dateRange}`,
    description: `Everything must go at ${name}. ${site.dateRange} at ${site.addressLine}.`,
    body,
  });
}
