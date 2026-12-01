import { useTranslations } from "next-intl";

import { Section } from "@/components/layout/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ChainStory } from "./ChainStory";

export function ChainSection() {
  const chains = useTranslations("home.chains");
  return (
    <Section id="chains" aria-labelledby="chains-title">
      <SectionHeading id="chains-title" eyebrow={chains("eyebrow")} title={chains("title")} body={chains("body")} />
      <div className="mt-12 lg:mt-4">
        <ChainStory />
      </div>
    </Section>
  );
}
