"use client";

import { useId } from "react";

import { FieldLabel, Input } from "@/components/ui/input";
import { wantStep } from "@/constant/onboarding-content";
import type { OnboardingDraft } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import { categoryOptions } from "../category-options";
import { OptionGroup } from "../OptionGroup";
import { StepTitle } from "../StepTitle";

export function WantStep({
  draft,
  update,
}: {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
}) {
  const id = useId();
  const suggestions = draft.wantCategory ? wantStep.suggestions[draft.wantCategory] : [];

  return (
    <div className="mx-auto max-w-2xl">
      <StepTitle>{wantStep.title}</StepTitle>
      <OptionGroup
        className="mt-10"
        label={wantStep.title}
        options={categoryOptions}
        value={draft.wantCategory}
        onChange={(wantCategory) => update({ wantCategory, wantText: "" })}
      />

      {draft.wantCategory && (
        <div className="mt-10">
          <FieldLabel htmlFor={`${id}-specific`}>
            {wantStep.specificLabel} <span className="text-subhead text-text-tertiary">({wantStep.specificOptional})</span>
          </FieldLabel>
          <Input
            id={`${id}-specific`}
            value={draft.wantText}
            maxLength={50}
            placeholder={wantStep.specificPlaceholder}
            onChange={(e) => update({ wantText: e.target.value })}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((s) => {
              const selected = draft.wantText === s;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update({ wantText: selected ? "" : s })}
                  className={cn(
                    "h-9 cursor-pointer rounded-full border px-4 text-subhead-strong outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-[0.98]",
                    selected ? "border-primary bg-primary text-on-primary" : "border-border bg-surface text-text",
                  )}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
