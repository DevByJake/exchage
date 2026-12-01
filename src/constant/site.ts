// Site config (MASTER.md §4b). Text such as the tagline and description lives in
// `messages/<locale>/site.json`; the web manifest and OG image use the English one.
export const site = {
  name: "exchange-bd",
  /** Set NEXT_PUBLIC_SITE_URL to the real domain before launch (MASTER.md §4b). */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://exchange-bd.com").replace(/\/$/, ""),
  email: "hello@exchange-bd.com",
} as const;
