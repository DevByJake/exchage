import type { Metadata } from "next";

import { site } from "@/constant/site";
import { ChainSection } from "@/sections/home/ChainSection";
import { CommunitySection } from "@/sections/home/CommunitySection";
import { FaqSection } from "@/sections/home/FaqSection";
import { FinalCTA } from "@/sections/home/FinalCTA";
import { HeroSection } from "@/sections/home/HeroSection";
import { HowItWorksSection } from "@/sections/home/HowItWorksSection";
import { MarketplacePreview } from "@/sections/home/MarketplacePreview";
import { ProblemSection } from "@/sections/home/ProblemSection";
import { TrustSection } from "@/sections/home/TrustSection";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Organization + WebSite structured data (MASTER.md §4b).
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
      description: site.description,
      areaServed: { "@type": "Country", name: "Bangladesh" },
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      inLanguage: "en",
      publisher: { "@id": `${site.url}/#organization` },
    },
  ],
};

export default function HomePage() {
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
