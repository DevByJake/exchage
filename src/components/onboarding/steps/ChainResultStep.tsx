"use client";

import Image from "next/image";
import { ArrowDown } from "lucide-react";

import { ChainRing } from "@/components/shared/ChainRing";
import { chainStep } from "@/constant/onboarding-content";
import { buildDemoChain, type OnboardingDraft } from "@/lib/onboarding";
import { StepTitle } from "../StepTitle";

/** The payoff: the user's own item inside a demo chain (MASTER.md §5 step 9). */
export function ChainResultStep({ draft }: { draft: OnboardingDraft }) {
  const chain = buildDemoChain(draft, chainStep.you);
  const [you, a, b] = chain.nodes;

  const rows = [
    { image: you.gives.image, text: chainStep.youGive(you.gives.title, a.user.name), uploaded: !!draft.photo?.uploaded },
    { image: a.gives.image, text: chainStep.handoff(a.user.name, a.gives.title, b.user.name), uploaded: false },
    { image: b.gives.image, text: chainStep.youReceive(chain.receive.title, b.user.name), uploaded: false, highlight: true },
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
      <ChainRing nodes={chain.nodes} completeLabel={chainStep.complete} />

      <div>
        <StepTitle size="intro">{chainStep.title}</StepTitle>
        <p className="mt-4 text-body text-text-secondary md:text-[17px]">{chainStep.body}</p>

        <ol className="mt-8">
          {rows.map((row, i) => (
            <li key={row.text}>
              <div
                className={
                  row.highlight
                    ? "flex items-center gap-4 rounded-card border border-text bg-surface p-3 ring-1 ring-text"
                    : "flex items-center gap-4 rounded-card border border-border bg-surface p-3"
                }
              >
                <div className="relative size-14 shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted">
                  <Image src={row.image} alt="" fill sizes="56px" unoptimized={row.uploaded} className="object-cover" />
                </div>
                <span className="text-body-strong text-text">{row.text}</span>
              </div>
              {i < rows.length - 1 && (
                <ArrowDown className="mx-auto my-1.5 size-4 text-text-tertiary" strokeWidth={1.75} aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>

        <p className="mt-6 text-caption text-text-tertiary">{chainStep.note}</p>
      </div>
    </div>
  );
}
