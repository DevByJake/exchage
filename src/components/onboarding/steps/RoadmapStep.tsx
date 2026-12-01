import Image from "next/image";

import { roadmap } from "@/constant/onboarding-content";
import { StepTitle } from "../StepTitle";

/** Step 0: Airbnb-style overview of the three phases. */
export function RoadmapStep() {
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
      <StepTitle size="intro">{roadmap.title}</StepTitle>

      <ol className="divide-y divide-border">
        {roadmap.phases.map((phase, i) => (
          <li key={phase.title} className="flex gap-4 py-6 first:pt-0 last:pb-0 sm:gap-6">
            <span className="text-title2 text-text">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <h2 className="text-title2 text-text">{phase.title}</h2>
              <p className="mt-1.5 text-subhead text-text-secondary sm:text-body">{phase.body}</p>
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
