import { defineRouting } from "next-intl/routing";

/**
 * Locales and URL strategy (MASTER.md §4d). English has no prefix (`/about`);
 * Spanish and Bangla do (`/es/about`, `/bn/about`). First visits are matched to
 * the browser's Accept-Language; the choice is remembered in `NEXT_LOCALE`.
 */
export const routing = defineRouting({
  locales: ["en", "es", "bn"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: true,
  localeCookie: { name: "NEXT_LOCALE", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" },
});

export type Locale = (typeof routing.locales)[number];

/** Each language in its own script, for the switcher. */
export const localeNames: Record<Locale, string> = { en: "English", es: "Español", bn: "বাংলা" };

/** BCP-47 tags for Intl formatting and Open Graph. */
export const intlLocale: Record<Locale, string> = { en: "en-US", es: "es-ES", bn: "bn-BD" };
export const ogLocale: Record<Locale, string> = { en: "en_US", es: "es_ES", bn: "bn_BD" };

/** "/about" in `locale` → "/es/about" (no prefix for the default locale). */
export function localizePath(path: string, locale: Locale): string {
  if (locale === routing.defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** `alternates.languages` for a path: every locale plus `x-default` (MASTER.md §4b hreflang). */
export function languageAlternates(path: string): Record<string, string> {
  const entries = routing.locales.map((l) => [l, localizePath(path, l)] as const);
  return { ...Object.fromEntries(entries), "x-default": path };
}
