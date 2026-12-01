import { categoryStep } from "@/constant/onboarding-content";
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
  return (
    <div className="mx-auto max-w-2xl">
      <StepTitle>{categoryStep.title}</StepTitle>
      <OptionGroup
        className="mt-10"
        label={categoryStep.title}
        options={categoryOptions}
        value={draft.category}
        onChange={(category) => update({ category })}
      />
    </div>
  );
}
