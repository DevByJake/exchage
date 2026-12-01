import { ArrowUpRight, Mail } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { Section } from "@/components/layout/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { site } from "@/constant/site";
import { getFaqItems } from "@/lib/server/public-content";
import { FaqAccordion } from "./FaqAccordion";

/**
 * FAQ (MASTER.md §5 #10): sticky heading left, accordion right. Questions come
 * from the backend (ISR) with our copy as the fallback; JSON-LD uses the same items.
 */
export async function FaqSection() {
  const locale = await getLocale();
  const faq = await getTranslations("home.faq");
  const items = await getFaqItems(locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <Section id="faq" aria-labelledby="faq-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="faq-title" eyebrow={faq("eyebrow")} title={faq("title")} body={faq("body")} />

          {/* contact: double-ring link */}
          <a
            href={`mailto:${site.email}`}
            className="mt-10 inline-flex rounded-[18px] border border-border bg-background p-[3px] outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="flex items-center gap-4 rounded-[15px] border border-border bg-surface py-3 pr-4 pl-3">
              <span className="grid size-10 place-items-center rounded-md border border-border text-text">
                <Mail className="size-4" strokeWidth={1.75} />
              </span>
              <span>
                <span className="block font-mono text-micro text-text-tertiary uppercase">{faq("contactLabel")}</span>
                <span className="mt-0.5 block text-body-strong text-text">{faq("contactCta")}</span>
              </span>
              <ArrowUpRight className="ml-2 size-4 text-text-tertiary" strokeWidth={1.75} />
            </span>
          </a>
        </div>

        <FaqAccordion items={items} />
      </div>
    </Section>
  );
}
