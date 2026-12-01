import Image from "next/image";

import { onboardingChrome, phaseIntros } from "@/constant/onboarding-content";
import { StepTitle } from "../StepTitle";

/** "Step N" intro screen before each phase (text left, photo right on desktop). */
export function PhaseIntroStep({ phase }: { phase: 1 | 2 | 3 }) {
  const intro = phaseIntros[phase - 1];

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
      <div>
        <p className="text-body-strong text-text-secondary">{onboardingChrome.stepOf(phase)}</p>
        <StepTitle size="intro" className="mt-3">
          {intro.title}
        </StepTitle>
        <p className="mt-5 max-w-md text-body text-text-secondary md:text-[17px]">{intro.body}</p>
      </div>
      <div className="relative aspect-4/3 overflow-hidden rounded-xl border border-border bg-surface-muted lg:aspect-square">
        <Image src={intro.image} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" priority />
      </div>
    </div>
  );
}
