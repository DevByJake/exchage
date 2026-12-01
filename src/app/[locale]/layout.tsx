import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Bengali } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";

import { site } from "@/constant/site";
import { languageAlternates, ogLocale, routing } from "@/i18n/routing";
import { Providers } from "@/providers/Providers";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

// Mono is only for the chain visual's technical labels (MASTER.md §2).
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

// Geist has no Bengali glyphs, so this is the per-glyph fallback in the font stack
// (MASTER.md §4d). Not preloaded: the browser only fetches it when Bangla text renders.
const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  // No `weight`: it's a variable font (one file covers 400–700). Listing static
  // weights makes Google serve `l/font?kit=…` URLs that Turbopack dev can't load.
  variable: "--font-bengali",
  display: "swap",
  preload: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

// Root metadata (MASTER.md §4b). Pages set their own title, description and canonical.
export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "site" });
  const title = `${site.name}: ${t("tagline")}`;
  return {
    metadataBase: new URL(site.url),
    applicationName: site.name,
    title: { default: title, template: `%s · ${site.name}` },
    description: t("description"),
    keywords: t("keywords").split(",").map((k) => k.trim()),
    category: "marketplace",
    creator: site.name,
    publisher: site.name,
    formatDetection: { telephone: false, email: false, address: false },
    alternates: { canonical: locale === routing.defaultLocale ? "/" : `/${locale}`, languages: languageAlternates("/") },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title,
      description: t("description"),
      url: locale === routing.defaultLocale ? "/" : `/${locale}`,
      locale: ogLocale[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
    },
    twitter: { card: "summary_large_image", title, description: t("description") },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Static rendering for every page below (next-intl reads the locale from here, not headers).
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${geist.variable} ${geistMono.variable} ${notoBengali.variable}`} suppressHydrationWarning>
      {/* suppressHydrationWarning: extensions (e.g. ColorZilla's `cz-shortcut-listen`) add attributes to <body> before hydration. Applies to this element's attributes only. */}
      <body className="flex min-h-dvh flex-col" suppressHydrationWarning>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
