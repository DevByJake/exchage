"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { authLinks } from "@/constant/navigation";
import { useCountdown } from "@/hooks/use-countdown";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { getApiFieldErrors } from "@/lib/api-error";
import { emailSchema, resetPasswordSchema, type EmailValues, type ResetPasswordValues } from "@/lib/validations/auth";
import {
  useForgotPasswordMutation,
  useResendResetCodeMutation,
  useResetPasswordMutation,
  useVerifyResetOtpMutation,
} from "@/store/features/auth/auth-api";
import { OtpInput } from "./OtpInput";
import { PasswordChecklist } from "./PasswordChecklist";
import { PasswordInput } from "./PasswordInput";

type Step = "email" | "code" | "password";
const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

/** Forgot password (MASTER.md §5): email → 6-digit code → new password (logs the user in). */
export function ForgotPasswordFlow() {
  const t = useTranslations("auth.forgot");
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");

  return (
    <div>
      {step === "email" && (
        <EmailStep
          defaultEmail={email}
          onSent={(e) => {
            setEmail(e);
            setStep("code");
          }}
        />
      )}
      {step === "code" && <CodeStep email={email} onVerified={() => setStep("password")} onBack={() => setStep("email")} />}
      {step === "password" && <PasswordStep email={email} onBack={() => setStep("code")} />}

      <p className="mt-8 text-subhead text-text-secondary">
        <Link href={authLinks.login} className="text-subhead-strong text-text underline underline-offset-4">
          {t("backToLogin")}
        </Link>
      </p>
    </div>
  );
}

function StepHeader({ title, body }: { title: string; body: string }) {
  return (
    <>
      <h1 className="text-display text-balance text-text">{title}</h1>
      <p className="mt-3 text-body text-text-secondary">{body}</p>
    </>
  );
}

function SubmitButton({ loading, label, loadingLabel }: { loading: boolean; label: string; loadingLabel: string }) {
  return (
    <Button type="submit" block disabled={loading}>
      {loading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
      {loading ? loadingLabel : label}
    </Button>
  );
}

function EmailStep({ defaultEmail, onSent }: { defaultEmail: string; onSent: (email: string) => void }) {
  const id = useId();
  const t = useTranslations("auth.forgot.email");
  const errorMessage = useApiErrorMessage();
  const [forgotPassword, { isLoading, error }] = useForgotPasswordMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EmailValues>({ resolver: zodResolver(emailSchema), mode: "onTouched", defaultValues: { email: defaultEmail } });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await forgotPassword({ email }).unwrap();
      onSent(email);
    } catch {
      // shown via `error`
    }
  });

  return (
    <>
      <StepHeader title={t("title")} body={t("body")} />
      <form noValidate onSubmit={onSubmit} className="mt-10 space-y-5">
        <div>
          <FieldLabel htmlFor={`${id}-email`}>{t("label")}</FieldLabel>
          <Input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${id}-email-error` : undefined}
            {...register("email")}
          />
          <FieldError id={`${id}-email-error`}>{errors.email?.message}</FieldError>
        </div>
        <FormAlert>{error ? errorMessage(error) : null}</FormAlert>
        <SubmitButton loading={isLoading} label={t("submit")} loadingLabel={t("submitting")} />
      </form>
    </>
  );
}

function CodeStep({ email, onVerified, onBack }: { email: string; onVerified: () => void; onBack: () => void }) {
  const id = useId();
  const t = useTranslations("auth");
  const errorMessage = useApiErrorMessage();
  const [code, setCode] = useState("");
  /** Message keys, translated at render so they follow a language switch. */
  const [fieldError, setFieldError] = useState<"validation.codeRequired" | null>(null);
  const [notice, setNotice] = useState<"verify.resent" | null>(null);
  const cooldown = useCountdown(RESEND_COOLDOWN_SECONDS);
  const [verifyResetOtp, verifyState] = useVerifyResetOtpMutation();
  const [resendResetCode, resendState] = useResendResetCodeMutation();

  const submit = async (value: string) => {
    if (verifyState.isLoading) return;
    if (value.length !== CODE_LENGTH) return setFieldError("validation.codeRequired");
    setFieldError(null);
    setNotice(null);
    try {
      await verifyResetOtp({ email, resetCode: Number(value) }).unwrap();
      onVerified();
    } catch {
      setCode("");
    }
  };

  const resend = async () => {
    setNotice(null);
    try {
      await resendResetCode({ email }).unwrap();
      setNotice("verify.resent");
      cooldown.start(RESEND_COOLDOWN_SECONDS);
    } catch {
      // shown via resendState.error
    }
  };

  const serverError = verifyState.error ?? resendState.error;

  return (
    <>
      <StepHeader title={t("forgot.code.title")} body={t("forgot.code.body", { email })} />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit(code);
        }}
        className="mt-10 space-y-5"
      >
        <div>
          <label htmlFor={`${id}-code`} className="mb-2 block text-subhead-strong text-text">
            {t("forgot.code.label")}
          </label>
          <OtpInput
            id={`${id}-code`}
            value={code}
            onChange={(v) => {
              setCode(v);
              if (fieldError) setFieldError(null);
            }}
            onComplete={(v) => void submit(v)}
            invalid={!!fieldError || !!verifyState.error}
            disabled={verifyState.isLoading}
            autoFocus
            describedBy={fieldError ? `${id}-code-error` : undefined}
          />
          <FieldError id={`${id}-code-error`}>{fieldError && t(fieldError)}</FieldError>
        </div>
        <FormAlert>{serverError ? errorMessage(serverError) : null}</FormAlert>
        <FormAlert tone="success">{notice && t(notice)}</FormAlert>
        <SubmitButton loading={verifyState.isLoading} label={t("forgot.code.submit")} loadingLabel={t("forgot.code.submitting")} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={resend}
            disabled={cooldown.isRunning || resendState.isLoading}
            className="cursor-pointer rounded-sm text-subhead-strong text-text underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:text-text-tertiary disabled:no-underline"
          >
            {cooldown.isRunning ? t("verify.resendIn", { seconds: cooldown.secondsLeft }) : t("verify.resend")}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="cursor-pointer rounded-sm text-subhead-strong text-text-secondary underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {t("forgot.back")}
          </button>
        </div>
      </form>
    </>
  );
}

function PasswordStep({ email, onBack }: { email: string; onBack: () => void }) {
  const id = useId();
  const router = useRouter();
  const t = useTranslations("auth.forgot");
  const errorMessage = useApiErrorMessage();
  const [resetPassword, { isLoading, error }] = useResetPasswordMutation();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onTouched",
    defaultValues: { password: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "password" }) ?? "";

  const onSubmit = handleSubmit(async (values) => {
    try {
      await resetPassword({ email, ...values }).unwrap();
      toast(t("success"));
      router.replace("/");
      router.refresh();
    } catch (err) {
      const fields = getApiFieldErrors(err);
      (Object.keys(fields) as (keyof ResetPasswordValues)[]).forEach((f) => setError(f, { message: fields[f] }));
    }
  });

  return (
    <>
      <StepHeader title={t("password.title")} body={t("password.body")} />
      <form noValidate onSubmit={onSubmit} className="mt-10 space-y-5">
        <div>
          <FieldLabel htmlFor={`${id}-password`}>{t("password.newPassword")}</FieldLabel>
          <PasswordInput
            id={`${id}-password`}
            autoComplete="new-password"
            autoFocus
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? `${id}-password-error` : undefined}
            {...register("password")}
          />
          <PasswordChecklist password={password} />
          <FieldError id={`${id}-password-error`}>{errors.password?.message}</FieldError>
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-confirm`}>{t("password.confirmPassword")}</FieldLabel>
          <PasswordInput
            id={`${id}-confirm`}
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            aria-describedby={errors.confirmPassword ? `${id}-confirm-error` : undefined}
            {...register("confirmPassword")}
          />
          <FieldError id={`${id}-confirm-error`}>{errors.confirmPassword?.message}</FieldError>
        </div>
        <FormAlert>{error ? errorMessage(error) : null}</FormAlert>
        <SubmitButton loading={isLoading} label={t("password.submit")} loadingLabel={t("password.submitting")} />
        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer rounded-sm text-subhead-strong text-text-secondary underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {t("back")}
        </button>
      </form>
    </>
  );
}
