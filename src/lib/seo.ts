import type { Metadata } from "next";

import { site } from "@/constant/site";
import { languageAlternates, localizePath, ogLocale, routing, type Locale } from "@/i18n/routing";

const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: site.name };

/**
 * Complete per-page metadata (MASTER.md §4b, §4d). Pass translated `title` and
 * `description` (from `getTranslations` in `generateMetadata`) and the page's
 * unprefixed `path`; canonical, hreflang alternates and og:locale follow `locale`.
 * Next merges `openGraph`/`twitter` shallowly, so this always sets all of it.
 */
export function pageMetadata({
  title,
  description,
  path,
  locale,
  noIndex = false,
}: {
  title: string;
  description: string;
  /** Unprefixed path, e.g. "/about". */
  path: string;
  locale: Locale;
  /** Utility pages (verify email, reset password) stay out of search results. */
  noIndex?: boolean;
}): Metadata {
  const fullTitle = `${title} · ${site.name}`;
  const url = localizePath(path, locale);
  return {
    title,
    description,
    alternates: { canonical: url, ...(noIndex ? {} : { languages: languageAlternates(path) }) },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: ogLocale[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      url,
      title: fullTitle,
      description,
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [shareImage.url],
    },
  };
}
