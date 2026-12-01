"use client";

import { useTranslations } from "next-intl";
import { useId, useMemo } from "react";

import { FieldLabel, Input } from "@/components/ui/input";
import { WANT_SUGGESTIONS, wantText, type OnboardingDraft } from "@/lib/onboarding";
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
  const t = useTranslations("onboarding");
  const ct = useTranslations("common");
  const options = useMemo(() => categoryOptions(ct), [ct]);
  const suggestions = draft.wantCategory ? WANT_SUGGESTIONS[draft.wantCategory].map((key) => `${draft.wantCategory}.${key}`) : [];

  return (
    <div className="mx-auto max-w-2xl">
      <StepTitle>{t("want.title")}</StepTitle>
      <OptionGroup
        className="mt-10"
        label={t("want.title")}
        options={options}
        value={draft.wantCategory}
        onChange={(wantCategory) => update({ wantCategory, wantText: "", wantSuggestion: null })}
      />

      {draft.wantCategory && (
        <div className="mt-10">
          <FieldLabel htmlFor={`${id}-specific`}>
            {t("want.specificLabel")} <span className="text-subhead text-text-tertiary">({t("want.specificOptional")})</span>
          </FieldLabel>
          <Input
            id={`${id}-specific`}
            // A chosen suggestion shows in the current language; typing replaces it with free text.
            value={draft.wantSuggestion ? wantText(draft, t) : draft.wantText}
            maxLength={50}
            placeholder={t("want.specificPlaceholder")}
            onChange={(e) => update({ wantText: e.target.value, wantSuggestion: null })}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestions.map((key) => {
              const selected = draft.wantSuggestion === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update({ wantSuggestion: selected ? null : key, wantText: "" })}
                  className={cn(
                    "min-h-9 cursor-pointer rounded-full border px-4 py-1.5 text-subhead-strong outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-[0.98]",
                    selected ? "border-primary bg-primary text-on-primary" : "border-border bg-surface text-text",
                  )}
                >
                  {t(`want.suggestions.${key}` as Parameters<typeof t>[0])}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
