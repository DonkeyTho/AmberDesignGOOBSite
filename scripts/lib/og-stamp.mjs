// The facts printed on the link-preview image. If any of these change in
// content.js, the image must be regenerated with `npm run og`.
export function ogStamp(site) {
  return {
    name: site.business.name,
    dateRange: site.dateRange,
    addressLine: site.addressLine,
  };
}
