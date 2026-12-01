import Image from "next/image";
import { useTranslations } from "next-intl";

import { StepTitle } from "../StepTitle";

/** Phase id per step number (copy: `onboarding.intros.<id>`) and its photo. */
const phases = {
  1: { id: "have", image: "https://assets.lummi.ai/assets/QmSTcsEqQxW2D9BceVZ1pK7VeJcUg91mTEpEFek9SZi1JV" },
  2: { id: "want", image: "https://assets.lummi.ai/assets/QmTx5mcxCTM5hb93o5ACkvqgpL4KF79b33JwSuAzfa68AG?auto=format&w=1500" },
  3: { id: "chain", image: "https://assets.lummi.ai/assets/QmX3Wq5LrTZh3fzGNd6c2jYdQGTTgQtEST97xWFkg7Wxgo?auto=format&w=1500" },
} as const;

/** "Step N" intro screen before each phase (text left, photo right on desktop). */
export function PhaseIntroStep({ phase }: { phase: 1 | 2 | 3 }) {
  const t = useTranslations("onboarding");
  const intro = phases[phase];

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
      <div>
        <p className="text-body-strong text-text-secondary">{t("chrome.stepOf", { phase })}</p>
        <StepTitle size="intro" className="mt-3">
          {t(`intros.${intro.id}.title`)}
        </StepTitle>
        <p className="mt-5 max-w-md text-body text-text-secondary md:text-[17px]">{t(`intros.${intro.id}.body`)}</p>
      </div>
      <div className="relative aspect-4/3 overflow-hidden rounded-xl border border-border bg-surface-muted lg:aspect-square">
        <Image src={intro.image} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" priority />
      </div>
    </div>
  );
}
