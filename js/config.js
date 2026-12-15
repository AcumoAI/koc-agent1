/**
 * Valence Joseph — Site Configuration
 * ---------------------------------------------------------------------------
 * Update placeholder values below once real contact details, calendar links,
 * approved photos, and analytics IDs are confirmed.
 */
window.SITE_CONFIG = {
  agent: {
    firstName: "Valence",
    lastName: "Joseph",
    fullName: "Valence Joseph",
    title: "Knights of Columbus Field Agent",
    agency: "Bouvier Agency",
    designation: "2026 MDRT Member",
    serviceAreas: "Edmonton, Bonnyville & Cold Lake",
    serviceAreasFull: "Edmonton, Bonnyville & Cold Lake, Alberta",
    province: "Alberta",
    country: "Canada",
    domain: "https://valencejoseph.ca",

    // Contact details
    phoneDisplay: "(587) 839-3256",
    phoneHref: "+15878393256",      // E.164 format for tel: and vCard
    email: "Valence.Joseph@kofc.org",

    // Approved scheduling calendar URL (e.g. Calendly / Microsoft Bookings)
    // Leave as "#contact" until an approved scheduling link is ready
    bookingUrl: "#contact",
    bookingOpensNewTab: false,

    // Official verification & external links
    linkedinUrl: "https://www.linkedin.com/in/valence-joseph/",
    agencyProfileUrl: "https://www.bouvieragency.com/",
    kofcWebsiteUrl: "https://www.kofc.org/",
  },

  /**
   * Optional real photography paths.
   * Sample images are shown by default until authentic photos are added.
   * When ready, drop photos into /assets/images/ and set the paths below
   * (e.g. "assets/images/valence-headshot.jpg").
   */
  photos: {
    headshot: "assets/images/valence-headshot.webp",
    headshotAlt: "Valence Joseph, Knights of Columbus Field Agent",
    familyOrCommunity: "assets/images/valence-community-collage.webp",
    familyOrCommunityAlt: "Photo collage of Valence Joseph with family, Knights of Columbus council members, and local parish community",
  },

  /**
   * Callback Form Endpoint (Resend serverless function)
   * Works automatically with Cloudflare Pages (/functions/api/callback.js),
   * Vercel (/api/callback.js), or local `node server.mjs`.
   */
  api: {
    callbackEndpoint: "/api/callback",
  },

  /**
   * Google Analytics 4 (subject to Knights of Columbus / agency approval).
   * Add your Measurement ID (e.g. "G-XXXXXXXXXX") when approved.
   */
  analytics: {
    ga4MeasurementId: "",
    debugConsole: false,
  },
};
