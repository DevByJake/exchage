import { Section } from "@/components/layout/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { chains } from "@/constant/home-content";
import { ChainStory } from "./ChainStory";

export function ChainSection() {
  return (
    <Section id="chains" aria-labelledby="chains-title">
      <SectionHeading id="chains-title" eyebrow={chains.eyebrow} title={chains.title} body={chains.body} />
      <div className="mt-12 lg:mt-4">
        <ChainStory />
      </div>
    </Section>
  );
}
