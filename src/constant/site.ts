export const site = {
  name: "exchange-bd",
  tagline: "Trade what you have. Get what you need.",
  description:
    "exchange-bd uses AI to match people into exchange chains, so everyone gives one item and gets the one they want. No money, no perfect match needed.",
  /** Set NEXT_PUBLIC_SITE_URL to the real domain before launch (MASTER.md §4b). */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://exchange-bd.com").replace(/\/$/, ""),
  email: "hello@exchange-bd.com",
  locale: "en_US",
  keywords: [
    "barter",
    "swap items",
    "exchange items Bangladesh",
    "trade without money",
    "AI matching",
    "exchange chain",
    "swap marketplace",
    "Dhaka swap",
    "secondhand exchange",
  ],
  /** Tab title shown while the user is on another tab (MASTER.md §4b). */
  tabAwayTitle: "Come back, your chain is waiting · exchange-bd",
} as const;
