"use client";

import { useTranslations } from "next-intl";

import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";
import { ONBOARDING_FORM_IDS } from "@/lib/onboarding";
import { StepTitle } from "../StepTitle";

/** Onboarding step 11 (MASTER.md §5): the emailed 6-digit code. The bottom bar's button submits the form. */
export function VerifyStep({
  email,
  onVerified,
  onSubmittingChange,
  onChangeEmail,
}: {
  email: string;
  onVerified: () => void;
  onSubmittingChange: (submitting: boolean) => void;
  onChangeEmail: () => void;
}) {
  const t = useTranslations("auth.verify");

  return (
    <div className="mx-auto max-w-md">
      <StepTitle focusOnMount={false}>{t("title")}</StepTitle>
      <p className="mt-3 text-body text-text-secondary">{t("body", { email })}</p>
      <div className="mt-8">
        <VerifyEmailForm
          email={email}
          formId={ONBOARDING_FORM_IDS.verify}
          hideSubmit
          onVerified={onVerified}
          onSubmittingChange={onSubmittingChange}
          onChangeEmail={onChangeEmail}
        />
      </div>
    </div>
  );
}
