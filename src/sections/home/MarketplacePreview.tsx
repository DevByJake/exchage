import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { StartLink } from "@/components/auth/StartLink";
import { Section } from "@/components/layout/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";
import { MarketplaceGrid } from "./MarketplaceGrid";

export function MarketplacePreview() {
  const t = useTranslations("home.marketplace");
  return (
    <Section id="marketplace" aria-labelledby="marketplace-title" className="pt-0 md:pt-0 lg:pt-4">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <SectionHeading id="marketplace-title" eyebrow={t("eyebrow")} title={t("title")} body={t("body")} />
        <Button asChild variant="secondary" className="hidden shrink-0 md:inline-flex">
          <StartLink>
            {t("cta")}
            <ArrowRight strokeWidth={1.75} />
          </StartLink>
        </Button>
      </div>

      <div className="mt-10 md:mt-14">
        <MarketplaceGrid />
      </div>

      <Button asChild variant="secondary" block className="mt-8 md:hidden">
        <StartLink>
          {t("cta")}
          <ArrowRight strokeWidth={1.75} />
        </StartLink>
      </Button>
    </Section>
  );
}
