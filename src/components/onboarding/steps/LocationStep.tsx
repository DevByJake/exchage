"use client";

import { Truck } from "lucide-react";
import { useId } from "react";

import { Switch } from "@/components/ui/switch";
import { locationStep } from "@/constant/onboarding-content";
import type { OnboardingDraft } from "@/lib/onboarding";
import { OptionGroup } from "../OptionGroup";
import { StepTitle } from "../StepTitle";

const hubOptions = locationStep.hubs.map((h) => ({ value: h.value, label: h.label, description: h.areas }));

export function LocationStep({
  draft,
  update,
}: {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
}) {
  const id = useId();

  return (
    <div className="mx-auto max-w-2xl">
      <StepTitle>{locationStep.title}</StepTitle>
      <p className="mt-3 text-body text-text-secondary">{locationStep.body}</p>

      <OptionGroup
        className="mt-10"
        layout="rows"
        label={locationStep.title}
        options={hubOptions}
        value={draft.hub}
        onChange={(hub) => update({ hub })}
      />

      <div className="mt-6 flex items-center gap-4 rounded-card border border-border bg-surface px-5 py-4">
        <Truck className="size-6 shrink-0 text-text" strokeWidth={1.5} />
        <div className="min-w-0 flex-1">
          <label htmlFor={`${id}-courier`} className="block cursor-pointer text-body-strong text-text">
            {locationStep.courierLabel}
          </label>
          <p id={`${id}-courier-hint`} className="mt-0.5 text-subhead text-text-secondary">
            {locationStep.courierHint}
          </p>
        </div>
        <Switch
          id={`${id}-courier`}
          aria-describedby={`${id}-courier-hint`}
          checked={draft.courier}
          onCheckedChange={(courier) => update({ courier })}
        />
      </div>
    </div>
  );
}
