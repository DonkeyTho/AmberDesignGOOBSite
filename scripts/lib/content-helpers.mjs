// Values derived from content.js, computed once so every page agrees.

const isPlaceholder = (value) => /^\[[^\]]+\]$/.test(String(value).trim());

/**
 * Parse "YYYY-MM-DD" as a calendar date (noon UTC avoids timezone day-shifts).
 * Returns null for a "[PLACEHOLDER]" so the site can be built before dates are set.
 */
function parseDate(iso) {
  if (isPlaceholder(iso)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    throw new Error(`content.js: date "${iso}" must look like YEAR-MONTH-DAY, e.g. 2027-01-15`);
  }
  return new Date(`${iso}T12:00:00Z`);
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function derive(content) {
  const start = parseDate(content.dates.start);
  const end = parseDate(content.dates.end);
  if (start && end && end < start) throw new Error("content.js: the sale end date is before the start date");

  // A phone number is only dialable once it's real digits like +15405550123.
  const dial = content.phone.dial;
  if (!isPlaceholder(dial) && !/^\+\d{8,15}$/.test(dial)) {
    throw new Error(`content.js: phone.dial "${dial}" must be digits with +1 in front, e.g. +15405550123`);
  }

  const { street, city, state, zip } = content.address;
  const addressLine = `${street}, ${city}, ${state} ${zip}`;
  const mapsQuery = encodeURIComponent(addressLine);

  return {
    // "January 15 – February 28, 2027"
    dateRange: start && end ? dateFormat.formatRange(start, end) : "[SALE DATES]",
    startDate: start,
    endDate: end,
    addressLine,
    // Google's universal URL opens the Maps app on Android and iPhone if installed.
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
    appleMapsUrl: `https://maps.apple.com/?q=${mapsQuery}`,
    // Placeholder phone: link to the contact details instead of a broken tel: link.
    telUrl: isPlaceholder(dial) ? "/#good-to-know" : `tel:${dial}`,
    siteUrl: content.siteUrl.replace(/\/+$/, ""),
  };
}

/** Collect every "[PLACEHOLDER]" string left in content.js, with its path. */
export function findPlaceholders(value, path = "content") {
  if (typeof value === "string") {
    return /\[[^\]]+\]/.test(value) ? [`${path}: ${value}`] : [];
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, v]) =>
      findPlaceholders(v, Array.isArray(value) ? `${path}[${key}]` : `${path}.${key}`),
    );
  }
  return [];
}
