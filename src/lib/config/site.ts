export const site = {
  name: "RutaRent",
  defaultCountry: "ae",
  defaultCity: "dubai",
  currencyCookie: "gc_currency",
  /** Last city the visitor chose, so pages without a city in the URL can keep the header flag. */
  marketCookie: "gc_market",
} as const;
export const SITE_ORG = {
  name: "RutaRent",
  // logoPath: "/logo.png",
  telephone: "+1 407 590 6100",
  email: "info@rizitech.com",

  parentOrganization: {
    name: "RiziTech",
    url: "https://rizitech.com",
  },
  sameAs: {
    facebook: "https://rutarent.com",
    instagram: "https://rutarent.com",
    youtube: "https://rutarent.com",
    tiktok: "https://rutarent.com",
  },
} as const;
