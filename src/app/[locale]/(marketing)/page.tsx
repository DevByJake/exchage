import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { site } from "@/constant/site";
import { languageAlternates, localizePath, type Locale } from "@/i18n/routing";
import { ChainSection } from "@/sections/home/ChainSection";
import { CommunitySection } from "@/sections/home/CommunitySection";
import { FaqSection } from "@/sections/home/FaqSection";
import { FinalCTA } from "@/sections/home/FinalCTA";
import { HeroSection } from "@/sections/home/HeroSection";
import { HowItWorksSection } from "@/sections/home/HowItWorksSection";
import { MarketplacePreview } from "@/sections/home/MarketplacePreview";
import { ProblemSection } from "@/sections/home/ProblemSection";
import { TrustSection } from "@/sections/home/TrustSection";

type Props = { params: Promise<{ locale: string }> };

// Title/description come from the locale layout; the home page only adds its canonical + hreflang.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: { canonical: localizePath("/", locale as Locale), languages: languageAlternates("/") } };
}

export default async function HomePage({ params }: Props) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("site");
  const tHome = await getTranslations("home.meta");
  const pageUrl = `${site.url}${localizePath("/", locale) === "/" ? "" : localizePath("/", locale)}`;

  // Organization + WebSite structured data (MASTER.md §4b), in the page language.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site.url}/#organization`,
        name: site.name,
        url: site.url,
        logo: `${site.url}/icon.svg`,
        email: site.email,
        description: t("description"),
        areaServed: { "@type": "Country", name: tHome("orgArea") },
      },
      {
        "@type": "WebSite",
        "@id": `${pageUrl}/#website`,
        url: pageUrl,
        name: site.name,
        description: t("description"),
        inLanguage: locale,
        publisher: { "@id": `${site.url}/#organization` },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HeroSection />
      <MarketplacePreview />
      <ProblemSection />
      <HowItWorksSection />
      <ChainSection />
      <CommunitySection />
      <TrustSection />
      <FaqSection />
      <FinalCTA />
    </>
  );
}
