// =====================================================================
//  SALE DETAILS: THE ONLY FILE YOU NEED TO EDIT
// =====================================================================
//
//  How to edit:
//   • Change only the text between the quotes "like this".
//   • Keep every comma at the end of a line. They separate the entries.
//   • Lines starting with // are notes for you. The website ignores them.
//   • Anything still in [SQUARE BRACKETS] is a placeholder. The build
//     prints a warning for each one so nothing unfinished goes live.
//
//  After saving: commit and push. The live site updates in about a minute.
// =====================================================================

export default {
  // ---------------------------------------------------------------
  //  AFTER THE SALE: change false to true and push.
  //  The site then shows a "sale has ended" banner and hides the
  //  call/directions buttons.
  // ---------------------------------------------------------------
  saleEnded: false,

  // The address the site lives at. Used for the QR code, the flyer,
  // and link previews when someone texts or shares the link.
  siteUrl: "https://amberdesign-sale.pages.dev",

  business: {
    name: "Amber Design",
    tagline: "Your amber specialist",
    ownerName: "[GRANDFATHER'S NAME]",
    yearsInBusiness: "[X]",
  },

  // ---------------------------------------------------------------
  //  DATES: write them as YEAR-MONTH-DAY, e.g. "2027-01-15".
  //  The site turns them into "January 15 – February 28, 2027".
  // ---------------------------------------------------------------
  dates: {
    start: "[START DATE]",
    end: "[END DATE]",
  },

  // One line per group of days. Add or remove lines as needed.
  // Example: { days: "Thursday – Saturday", time: "10 am – 5 pm" },
  hours: [
    { days: "[DAYS]", time: "[HOURS]" },
    { days: "[DAYS]", time: "[HOURS]" },
  ],

  phone: {
    // How the number is shown on screen, e.g. "(540) 555-0123":
    display: "[PHONE]",
    // Digits only, with +1 in front, e.g. "+15405550123". This is what the phone dials:
    dial: "[PHONE]",
  },

  address: {
    street: "[123 Main Street]",
    city: "[Town]",
    state: "[ST]",
    zip: "[00000]",
  },

  parkingNotes: [
    "[Free parking in the lot behind the building.]",
    "[Loading door on the side street for large items.]",
  ],

  // ---------------------------------------------------------------
  //  WHAT'S FOR SALE
  //  "image" is the photo's file name in the images folder, without
  //  the ending (.jpg / .webp). "alt" describes the photo for people
  //  who can't see it. Write what's actually in the picture.
  // ---------------------------------------------------------------
  categories: [
    {
      name: "Amber Jewelry",
      description: "[Necklaces, bracelets, rings and earrings.]",
      image: "placeholder-jewelry",
      alt: "[Amber bead bracelets laid out on a white table]",
    },
    {
      name: "Loose Amber & Stones",
      description: "[Polished pieces, beads and raw amber.]",
      image: "placeholder-stones",
      alt: "[A tray of polished amber stones in yellow and honey tones]",
    },
    {
      name: "Gifts & Décor",
      description: "[Figurines, boxes and decorative pieces.]",
      image: "placeholder-gifts",
      alt: "[Small amber figurines on a glass shelf]",
    },
    {
      name: "Display Cases & Shelving",
      description: "[Glass cases, wall shelving and counters.]",
      image: "placeholder-fixtures",
      alt: "[Lighted glass display cases inside the store]",
    },
  ],

  // Are store fixtures (shelves, display cases, counters) for sale?
  // true = for sale, false = not for sale
  fixturesForSale: true,

  // ---------------------------------------------------------------
  //  DEALS: one entry per deal. "headline" is the big text.
  // ---------------------------------------------------------------
  deals: [
    { headline: "[40% off]", details: "[All jewelry]" },
    { headline: "[50% off]", details: "[Gifts and décor]" },
    { headline: "[Make an offer]", details: "[Display cases and shelving]" },
  ],

  goodToKnow: {
    payment: ["[Cash]", "[Credit and debit cards]"],
    // true shows "All sales are final. No returns or exchanges."
    allSalesFinal: true,
    largeItems: "[Bring help and a truck for large items. We can't deliver.]",
  },

  // ---------------------------------------------------------------
  //  THANK-YOU MESSAGE: one entry per paragraph.
  // ---------------------------------------------------------------
  thankYou: {
    paragraphs: [
      "[A short thank-you message from the owner goes here.]",
      "[A second paragraph, if you want one.]",
    ],
  },

  // Shown at the top of the site once saleEnded is true.
  endedMessage: "Our going-out-of-business sale has ended. Thank you to everyone who came by!",
};
