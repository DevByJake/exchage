"use client";

import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldError } from "@/components/ui/input";
import { useCountdown } from "@/hooks/use-countdown";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { useResendVerifyCodeMutation, useVerifyEmailMutation } from "@/store/features/auth/auth-api";
import { OtpInput } from "./OtpInput";

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

type VerifyEmailFormProps = {
  email: string;
  onVerified: () => void;
  /** Lets an external button submit this form (onboarding bottom bar). */
  formId?: string;
  /** Hide the built-in submit button when an external one is used. */
  hideSubmit?: boolean;
  onSubmittingChange?: (submitting: boolean) => void;
  onChangeEmail?: () => void;
};

/**
 * 6-digit email verification (MASTER.md §5). Verifying logs the user in via the
 * BFF; "Resend" is rate-limited client-side with a cooldown.
 */
export function VerifyEmailForm({ email, onVerified, formId, hideSubmit, onSubmittingChange, onChangeEmail }: VerifyEmailFormProps) {
  const id = useId();
  const t = useTranslations("auth");
  const errorMessage = useApiErrorMessage();
  const [code, setCode] = useState("");
  /** Message keys, translated at render so they follow a language switch. */
  const [fieldError, setFieldError] = useState<"validation.codeRequired" | null>(null);
  const [notice, setNotice] = useState<"verify.resent" | null>(null);
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  // Auto-submit on the 6th digit and Enter can fire together; only one request may run.
  const submitting = useRef(false);

  const [verifyEmail, verifyState] = useVerifyEmailMutation();
  const [resendCode, resendState] = useResendVerifyCodeMutation();

  useEffect(() => {
    onSubmittingChange?.(verifyState.isLoading);
  }, [verifyState.isLoading, onSubmittingChange]);

  const submit = useCallback(
    async (value: string) => {
      if (submitting.current) return;
      if (value.length !== CODE_LENGTH) return setFieldError("validation.codeRequired");
      setFieldError(null);
      setNotice(null);
      submitting.current = true;
      try {
        await verifyEmail({ email, verifyCode: Number(value) }).unwrap();
        onVerified();
      } catch {
        setCode("");
      } finally {
        submitting.current = false;
      }
    },
    [email, onVerified, verifyEmail],
  );

  const resend = async () => {
    setNotice(null);
    try {
      await resendCode({ email }).unwrap();
      setNotice("verify.resent");
      cooldown.start(RESEND_COOLDOWN_SECONDS);
    } catch {
      // shown below via resendState.error
    }
  };

  const serverError = verifyState.error ?? resendState.error;

  return (
    <form
      id={formId}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit(code);
      }}
      className="space-y-5"
    >
      <div>
        <label htmlFor={`${id}-code`} className="mb-2 block text-subhead-strong text-text">
          {t("verify.codeLabel")}
        </label>
        <OtpInput
          id={`${id}-code`}
          value={code}
          onChange={(v) => {
            setCode(v);
            if (fieldError) setFieldError(null);
          }}
          onComplete={(v) => void submit(v)}
          length={CODE_LENGTH}
          invalid={!!fieldError || !!verifyState.error}
          disabled={verifyState.isLoading}
          autoFocus
          describedBy={fieldError ? `${id}-code-error` : undefined}
        />
        <FieldError id={`${id}-code-error`}>{fieldError && t(fieldError)}</FieldError>
      </div>

      <FormAlert>{serverError ? errorMessage(serverError) : null}</FormAlert>
      <FormAlert tone="success">{notice && t(notice)}</FormAlert>

      {!hideSubmit && (
        <Button type="submit" block disabled={verifyState.isLoading}>
          {verifyState.isLoading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
          {verifyState.isLoading ? t("verify.submitting") : t("verify.submit")}
        </Button>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 text-subhead">
        <button
          type="button"
          onClick={resend}
          disabled={cooldown.isRunning || resendState.isLoading}
          className="cursor-pointer rounded-sm text-subhead-strong text-text underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:text-text-tertiary disabled:no-underline"
        >
          {cooldown.isRunning ? t("verify.resendIn", { seconds: cooldown.secondsLeft }) : t("verify.resend")}
        </button>
        {onChangeEmail && (
          <span className="text-text-secondary">
            {t("verify.wrongEmail")}{" "}
            <button
              type="button"
              onClick={onChangeEmail}
              className="cursor-pointer rounded-sm text-subhead-strong text-text underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {t("verify.changeEmail")}
            </button>
          </span>
        )}
      </div>
    </form>
  );
}
