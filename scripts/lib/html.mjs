// Tiny HTML templating built on JavaScript tagged template literals.
//
//   html`<p>${userText}</p>`  → userText is HTML-escaped automatically
//   html`<p>${raw(markup)}</p>` → markup is inserted as-is (use sparingly)
//
// Escaping by default means a stray "<" or "&" typed into content.js can
// never break the page or inject markup.

class SafeHtml {
  constructor(value) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

/** Mark a string as trusted HTML so it is not escaped. */
export function raw(value) {
  return new SafeHtml(String(value));
}

function renderValue(value) {
  // null/undefined/false render as nothing, so `${cond && html`...`}` works.
  if (value === null || value === undefined || value === false) return "";
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(renderValue).join("");
  return escapeHtml(value);
}

export function html(strings, ...values) {
  let out = strings[0];
  values.forEach((value, i) => {
    out += renderValue(value) + strings[i + 1];
  });
  return new SafeHtml(out);
}
