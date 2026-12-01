import Image from "next/image";
import { useTranslations } from "next-intl";

import { StepTitle } from "../StepTitle";

/** The three phases in order (copy: `onboarding.roadmap.phases.<id>`). */
const phases = [
  { id: "have", image: "https://assets.lummi.ai/assets/QmSTcsEqQxW2D9BceVZ1pK7VeJcUg91mTEpEFek9SZi1JV" },
  { id: "want", image: "https://assets.lummi.ai/assets/QmTx5mcxCTM5hb93o5ACkvqgpL4KF79b33JwSuAzfa68AG?auto=format&w=1500" },
  { id: "chain", image: "https://assets.lummi.ai/assets/QmYZ7ENStx5o586mP6CawUXKq7uYFhzGkF5JUUoCTUshXv?auto=format&w=1500" },
] as const;

/** Step 0: Airbnb-style overview of the three phases. */
export function RoadmapStep() {
  const t = useTranslations("onboarding.roadmap");

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
      <StepTitle size="intro">{t("title")}</StepTitle>

      <ol className="divide-y divide-border">
        {phases.map((phase, i) => (
          <li key={phase.id} className="flex gap-4 py-6 first:pt-0 last:pb-0 sm:gap-6">
            <span className="text-title2 text-text">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <h2 className="text-title2 text-text">{t(`phases.${phase.id}.title`)}</h2>
              <p className="mt-1.5 text-subhead text-text-secondary sm:text-body">{t(`phases.${phase.id}.body`)}</p>
            </div>
            <div className="relative size-20 shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted sm:size-28">
              <Image src={phase.image} alt="" fill sizes="112px" className="object-cover" priority />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
