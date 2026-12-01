"use client";

import { useTranslations } from "next-intl";
import { useMemo } from "react";

import type { OnboardingDraft } from "@/lib/onboarding";
import { categoryOptions } from "../category-options";
import { OptionGroup } from "../OptionGroup";
import { StepTitle } from "../StepTitle";

export function CategoryStep({
  draft,
  update,
}: {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
}) {
  const t = useTranslations("onboarding.category");
  const ct = useTranslations("common");
  const options = useMemo(() => categoryOptions(ct), [ct]);

  return (
    <div className="mx-auto max-w-2xl">
      <StepTitle>{t("title")}</StepTitle>
      <OptionGroup
        className="mt-10"
        label={t("title")}
        options={options}
        value={draft.category}
        onChange={(category) => update({ category })}
      />
    </div>
  );
}
