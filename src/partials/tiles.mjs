// The row of colored squares from the Amber Design business card,
// used as a decorative divider. Purely visual, so hidden from screen readers.
import { html } from "../../scripts/lib/html.mjs";

// Same color order as the top row of the card.
const ROW = ["orange", "gold", "lemon", "yellow", "lemon", "brown", "gold", "lemon", "yellow", "brown"];

export function tiles(extraClass = "") {
  return html`<div class="tiles ${extraClass}" aria-hidden="true">${ROW.map(
    (color) => html`<span class="tile tile--${color}"></span>`,
  )}</div>`;
}
