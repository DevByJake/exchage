import { useTranslations } from "next-intl";

import { Section } from "@/components/layout/Section";
import { BlueprintCanvas } from "@/components/shared/blueprint/BlueprintCanvas";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ChainChat } from "./ChainChat";

const POINTS = ["chat", "hubs", "courier"] as const;

/** Community (MASTER.md §5 #9): heading + points, then a full-width 1:1 chat preview. */
export function CommunitySection() {
  const t = useTranslations("home.community");
  return (
    <Section id="community" aria-labelledby="community-title">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-20">
        <SectionHeading id="community-title" eyebrow={t("eyebrow")} title={t("title")} body={t("body")} />

        <ul className="border-t border-border">
          {POINTS.map((point, i) => (
            <li key={point} className="grid grid-cols-[48px_1fr] gap-2 border-b border-border py-4">
              <span className="pt-1 font-mono text-micro text-text-tertiary">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-body-strong text-text">{t(`points.${point}.title`)}</h3>
                <p className="mt-1 text-subhead text-text-secondary">{t(`points.${point}.body`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <BlueprintCanvas guides={false} className="mt-12 md:mt-16" contentClassName="py-6 sm:px-10 sm:py-10 lg:px-14">
        <p className="mb-5 flex items-center gap-2 font-mono text-micro text-text-tertiary uppercase">
          <span aria-hidden="true" className="size-1.5 bg-text" />
          {t("chat.label")}
        </p>
        <ChainChat />
      </BlueprintCanvas>
    </Section>
  );
}
