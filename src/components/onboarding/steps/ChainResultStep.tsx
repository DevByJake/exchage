"use client";

import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { ChainRing } from "@/components/shared/ChainRing";
import { buildDemoChain, type OnboardingDraft } from "@/lib/onboarding";
import { StepTitle } from "../StepTitle";

/** The payoff: the user's own item inside a demo chain (MASTER.md §5 step 9). */
export function ChainResultStep({ draft }: { draft: OnboardingDraft }) {
  const t = useTranslations("onboarding");
  const mt = useTranslations("marketplace");
  const chain = buildDemoChain(draft, t, mt);
  const [you, a, b] = chain.nodes;

  const rows = [
    { image: you.gives.image, text: t("chain.youGive", { item: you.gives.title, receiver: a.user.name }), uploaded: !!draft.photo?.uploaded },
    { image: a.gives.image, text: t("chain.handoff", { giver: a.user.name, item: a.gives.title, receiver: b.user.name }), uploaded: false },
    { image: b.gives.image, text: t("chain.youReceive", { item: chain.receive.title, giver: b.user.name }), uploaded: false, highlight: true },
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
      <ChainRing nodes={chain.nodes} completeLabel={t("chain.complete")} />

      <div>
        <StepTitle size="intro">{t("chain.title")}</StepTitle>
        <p className="mt-4 text-body text-text-secondary md:text-[17px]">{t("chain.body")}</p>

        <ol className="mt-8">
          {rows.map((row, i) => (
            <li key={i}>
              <div
                className={
                  row.highlight
                    ? "relative bolts bolts-sm flex items-center gap-4 rounded-card border border-text bg-surface p-3 ring-1 ring-text"
                    : "relative bolts bolts-sm flex items-center gap-4 rounded-card border border-border bg-surface p-3"
                }
              >
                <div className="relative size-14 shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted">
                  <Image src={row.image} alt="" fill sizes="56px" unoptimized={row.uploaded} className="object-cover" />
                </div>
                <span className="min-w-0 text-body-strong wrap-break-word text-text">{row.text}</span>
              </div>
              {i < rows.length - 1 && (
                <ArrowDown className="mx-auto my-1.5 size-4 text-text-tertiary" strokeWidth={1.75} aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>

        <p className="mt-6 text-caption text-text-tertiary">{t("chain.note")}</p>
      </div>
    </div>
  );
}
