"use client";

import { Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useMemo } from "react";

import { Switch } from "@/components/ui/switch";
import { HUBS, type OnboardingDraft } from "@/lib/onboarding";
import { OptionGroup } from "../OptionGroup";
import { StepTitle } from "../StepTitle";

export function LocationStep({
  draft,
  update,
}: {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
}) {
  const id = useId();
  const t = useTranslations("onboarding.location");
  const ct = useTranslations("common");
  const hubOptions = useMemo(
    () => HUBS.map((hub) => ({ value: hub as string, label: ct(`hubs.${hub}.label`), description: ct(`hubs.${hub}.areas`) })),
    [ct],
  );

  return (
    <div className="mx-auto max-w-2xl">
      <StepTitle>{t("title")}</StepTitle>
      <p className="mt-3 text-body text-text-secondary">{t("body")}</p>

      <OptionGroup
        className="mt-10"
        layout="rows"
        label={t("title")}
        options={hubOptions}
        value={draft.hub}
        onChange={(hub) => update({ hub })}
      />

      <div className="relative bolts bolts-sm mt-6 flex items-center gap-4 rounded-card border border-border bg-surface px-5 py-4">
        <Truck className="size-6 shrink-0 text-text" strokeWidth={1.5} />
        <div className="min-w-0 flex-1">
          <label htmlFor={`${id}-courier`} className="block cursor-pointer text-body-strong text-text">
            {t("courierLabel")}
          </label>
          <p id={`${id}-courier-hint`} className="mt-0.5 text-subhead text-text-secondary">
            {t("courierHint")}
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
