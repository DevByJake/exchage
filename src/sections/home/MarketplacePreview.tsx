import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Section } from "@/components/layout/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";
import { marketplace } from "@/constant/home-content";
import { authLinks } from "@/constant/navigation";
import { MarketplaceGrid } from "./MarketplaceGrid";

export function MarketplacePreview() {
  return (
    <Section id="marketplace" aria-labelledby="marketplace-title" className="pt-0 md:pt-0 lg:pt-4">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <SectionHeading id="marketplace-title" eyebrow={marketplace.eyebrow} title={marketplace.title} body={marketplace.body} />
        <Button asChild variant="secondary" className="hidden shrink-0 md:inline-flex">
          <Link href={authLinks.signup}>
            {marketplace.cta}
            <ArrowRight strokeWidth={1.75} />
          </Link>
        </Button>
      </div>

      <div className="mt-10 md:mt-14">
        <MarketplaceGrid />
      </div>

      <Button asChild variant="secondary" block className="mt-8 md:hidden">
        <Link href={authLinks.signup}>
          {marketplace.cta}
          <ArrowRight strokeWidth={1.75} />
        </Link>
      </Button>
    </Section>
  );
}
