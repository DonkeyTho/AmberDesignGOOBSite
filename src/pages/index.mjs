// The main sale page. Every value comes from content.js via `site`.
import { html, raw } from "../../scripts/lib/html.mjs";
import { layout } from "../partials/layout.mjs";
import { picture } from "../partials/picture.mjs";
import { tiles } from "../partials/tiles.mjs";

// Card photos: full width on phones, two columns from 40rem,
// and never wider than half the 64rem page container.
const CARD_SIZES = "(min-width: 64rem) 31rem, (min-width: 40rem) 50vw, 100vw";

function wordmark(site) {
  // Text version of the card's "amber DESIGN" logo. The visible text is
  // the business name, so screen readers hear it normally.
  const [first, ...rest] = site.business.name.split(" ");
  return html`<p class="wordmark">
    <span class="wordmark__main">${first.toLowerCase()}</span>
    ${rest.length > 0 && html`<span class="wordmark__sub">${rest.join(" ")}</span>`}
  </p>`;
}

// Inline SVG icons: no icon font or extra request, and they inherit the
// button's text color. aria-hidden because the button text says it all.
const ICON_PHONE = raw(`<svg class="button__icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>`);
const ICON_PIN = raw(`<svg class="button__icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`);

function actionButtons(site) {
  if (site.saleEnded) return "";
  return html`<div class="actions">
    <a class="button button--primary" href="${site.telUrl}">${ICON_PHONE} Call ${site.phone.display}</a>
    <a class="button button--secondary" href="${site.googleMapsUrl}">${ICON_PIN} Get directions</a>
  </div>
  <p class="actions__alt"><a href="${site.appleMapsUrl}">Open in Apple Maps instead</a></p>`;
}

function endedBanner(site) {
  if (!site.saleEnded) return "";
  return html`<div class="ended-banner" role="status">
    <p><strong>Sale ended.</strong> ${site.endedMessage}</p>
  </div>`;
}

function hero(site) {
  return html`<header class="hero">
    <div class="container">
      ${wordmark(site)}
      ${tiles("tiles--hero")}
      <h1 class="hero__title">
        <span class="hero__kicker">Going Out of Business Sale</span>
        <span class="hero__shout">Everything Must Go</span>
      </h1>
      <p class="hero__dates">
        ${site.saleEnded ? html`<s>${site.dateRange}</s>` : site.dateRange}
      </p>
      ${actionButtons(site)}
    </div>
  </header>`;
}

function whenWhere(site) {
  return html`<section class="section" aria-labelledby="when-where">
    <div class="container">
      <h2 id="when-where">When &amp; Where</h2>
      <div class="info-grid">
        <div class="info-block">
          <h3>Dates</h3>
          <p class="info-block__big">${site.dateRange}</p>
        </div>
        <div class="info-block">
          <h3>Address</h3>
          <address class="info-block__big">
            ${site.address.street}<br>
            ${site.address.city}, ${site.address.state} ${site.address.zip}
          </address>
          <p><a href="${site.googleMapsUrl}">Get directions</a></p>
        </div>
        <div class="info-block">
          <h3>Hours</h3>
          <dl class="hours">
            ${site.hours.map((h) => html`<div class="hours__row">
              <dt>${h.days}</dt><dd>${h.time}</dd>
            </div>`)}
          </dl>
        </div>
        <div class="info-block">
          <h3>Parking &amp; Loading</h3>
          <ul class="list">
            ${site.parkingNotes.map((note) => html`<li>${note}</li>`)}
          </ul>
        </div>
      </div>
    </div>
  </section>`;
}

function forSale(site) {
  return html`<section class="section section--tinted" aria-labelledby="for-sale">
    <div class="container">
      <h2 id="for-sale">What&rsquo;s for Sale</h2>
      <ul class="cards">
        ${site.categories.map((c) => html`<li class="card">
          ${picture(site, { name: c.image, alt: c.alt, sizes: CARD_SIZES })}
          <div class="card__body">
            <h3>${c.name}</h3>
            <p>${c.description}</p>
          </div>
        </li>`)}
      </ul>
      <p class="callout">
        ${site.fixturesForSale
          ? html`<strong>Store fixtures are for sale too:</strong> display cases, shelving and counters.`
          : html`<strong>Please note:</strong> store fixtures and shelving are <em>not</em> for sale.`}
      </p>
    </div>
  </section>`;
}

function deals(site) {
  return html`<section class="section" aria-labelledby="deals">
    <div class="container">
      <h2 id="deals">Deals</h2>
      <ul class="deals">
        ${site.deals.map((d) => html`<li class="deal">
          <p class="deal__headline">${d.headline}</p>
          <p class="deal__details">${d.details}</p>
        </li>`)}
      </ul>
    </div>
  </section>`;
}

function goodToKnow(site) {
  const g = site.goodToKnow;
  return html`<section class="section section--tinted" aria-labelledby="good-to-know">
    <div class="container">
      <h2 id="good-to-know">Good to Know</h2>
      <ul class="facts">
        <li class="fact">
          <h3>Payment accepted</h3>
          <p>${g.payment.join(", ")}</p>
        </li>
        ${g.allSalesFinal && html`<li class="fact">
          <h3>All sales final</h3>
          <p>No returns or exchanges.</p>
        </li>`}
        <li class="fact">
          <h3>Large items</h3>
          <p>${g.largeItems}</p>
        </li>
        <li class="fact">
          <h3>Questions?</h3>
          <p>Call <a href="${site.telUrl}">${site.phone.display}</a></p>
        </li>
      </ul>
    </div>
  </section>`;
}

function thankYou(site) {
  const b = site.business;
  return html`<section class="section" aria-labelledby="thank-you">
    <div class="container container--narrow">
      <h2 id="thank-you">Thank You</h2>
      <figure class="thanks">
        <blockquote>
          ${site.thankYou.paragraphs.map((p) => html`<p>${p}</p>`)}
        </blockquote>
        <figcaption>
          ${b.ownerName}, ${b.name}<br>
          <span class="thanks__years">${b.yearsInBusiness} years in business</span>
        </figcaption>
      </figure>
    </div>
  </section>`;
}

function footer(site) {
  return html`<footer class="footer">
    ${tiles()}
    <div class="container">
      <p class="footer__name">${site.business.name}</p>
      <p>${site.business.tagline}</p>
      <p>${site.addressLine}<br><a href="${site.telUrl}">${site.phone.display}</a></p>
    </div>
  </footer>`;
}

export default function renderIndex(site) {
  const name = site.business.name;

  const body = html`
  ${endedBanner(site)}
  ${hero(site)}
  <main id="main">
    ${whenWhere(site)}
    ${forSale(site)}
    ${deals(site)}
    ${goodToKnow(site)}
    ${thankYou(site)}
  </main>
  ${footer(site)}`;

  return layout(site, {
    title: `${name}: Going Out of Business Sale, ${site.dateRange}`,
    description: `Everything must go at ${name}. ${site.dateRange} at ${site.addressLine}.`,
    bodyClass: site.saleEnded ? "is-ended" : "",
    body,
  });
}
