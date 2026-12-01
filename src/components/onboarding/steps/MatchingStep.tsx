"use client";

import Image from "next/image";
import { BrainCog, Check, LoaderCircle } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

import { categories } from "@/constant/mock-items";
import { matchingStep } from "@/constant/onboarding-content";
import type { OnboardingDraft } from "@/lib/onboarding";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { StepTitle } from "../StepTitle";

const LINE_MS = 950;

/** Short "finding your chain" sequence; auto-advances (MASTER.md §5 step 8). */
export function MatchingStep({ draft, onDone }: { draft: OnboardingDraft; onDone: () => void }) {
  const [done, setDone] = useState(0);
  const category = categories.find((c) => c.value === draft.wantCategory)?.label.toLowerCase();
  const wantLabel = draft.wantText.trim() || (category ? `a ${category} item` : "what you want");
  const lines = [
    matchingStep.lines[0](draft.title || "item"),
    matchingStep.lines[1](wantLabel),
    matchingStep.lines[2](),
  ];

  useEffect(() => {
    if (done >= lines.length) {
      const t = setTimeout(onDone, 500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setDone((d) => d + 1), LINE_MS);
    return () => clearTimeout(t);
  }, [done, lines.length, onDone]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center text-center">
      <div className="relative">
        <span className="absolute -top-3 -right-3 z-10 flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-label text-text uppercase">
          <BrainCog className="size-3 text-brand" strokeWidth={2} aria-hidden="true" />
          {matchingStep.badge}
        </span>
        <div className="relative size-40 overflow-hidden rounded-xl border border-border bg-surface-muted sm:size-48">
          {draft.photo && (
            <Image
              src={draft.photo.src}
              alt={draft.title}
              fill
              unoptimized={draft.photo.uploaded}
              sizes="192px"
              className="object-cover"
            />
          )}
        </div>
      </div>

      <StepTitle className="mt-10">{matchingStep.title}</StepTitle>

      <ul className="mt-8 w-full space-y-3 text-left" aria-live="polite">
        {lines.map((line, i) => {
          const isDone = i < done;
          const isActive = i === done;
          return (
            <motion.li
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: i <= done ? 1 : 0.35, y: 0 }}
              transition={{ duration: duration.slow, ease: ease.smooth }}
              className="flex items-center gap-3 rounded-md border border-border bg-surface px-4 py-3"
            >
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full",
                  isDone ? "bg-success text-on-primary" : "border border-border-strong text-text-tertiary",
                )}
              >
                {isDone ? (
                  <Check className="size-3.5" strokeWidth={2.5} />
                ) : isActive ? (
                  <LoaderCircle className="size-3.5 animate-spin" strokeWidth={2.5} />
                ) : null}
              </span>
              <span className={cn("text-body-strong", isDone || isActive ? "text-text" : "text-text-tertiary")}>{line}</span>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
