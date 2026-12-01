"use client";

import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Link } from "@/i18n/navigation";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { PasswordChecklist } from "@/components/auth/PasswordChecklist";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Checkbox } from "@/components/ui/checkbox";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { authLinks } from "@/constant/navigation";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { apiErrorMessageIncludes, getApiFieldErrors } from "@/lib/api-error";
import { ONBOARDING_FORM_IDS, wantText, type OnboardingDraft } from "@/lib/onboarding";
import { signupSchema, type SignupValues } from "@/lib/validations/auth";
import { useRegisterMutation } from "@/store/features/auth/auth-api";
import { StepTitle } from "../StepTitle";

export type RegisteredAccount = { name: string; email: string };

/**
 * Account creation via `POST /user/register-user` (MASTER.md §5 step 10). The
 * bottom bar's primary button submits this form via the `form` attribute;
 * submitting state is reported up. The backend then emails a 6-digit code.
 */
export function AccountStep({
  draft,
  defaultAccount,
  onSubmittingChange,
  onRegistered,
}: {
  draft: OnboardingDraft;
  /** Prefill when coming back from "Wrong email? Go back". */
  defaultAccount?: RegisteredAccount | null;
  onSubmittingChange: (submitting: boolean) => void;
  onRegistered: (account: RegisteredAccount) => void;
}) {
  const id = useId();
  const t = useTranslations("onboarding");
  const ct = useTranslations("common");
  const errorMessage = useApiErrorMessage();
  /** Kept as the raw error so the message follows a language switch. */
  const [formError, setFormError] = useState<unknown>(null);
  const [registerUser, { isLoading }] = useRegisterMutation();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
    defaultValues: {
      name: defaultAccount?.name ?? "",
      email: defaultAccount?.email ?? "",
      password: "",
      terms: false as unknown as true,
    },
  });
  const password = useWatch({ control, name: "password" }) ?? "";
  const wantLabel = wantText(draft, t) || (draft.wantCategory ? ct(`categories.${draft.wantCategory}`) : "");

  useEffect(() => {
    onSubmittingChange(isLoading);
  }, [isLoading, onSubmittingChange]);

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    setFormError(null);
    try {
      await registerUser({ name: name.trim(), email, password, confirmPassword: password }).unwrap();
      onRegistered({ name: name.trim(), email });
    } catch (error) {
      if (apiErrorMessageIncludes(error, "already exist")) {
        setError("email", { message: "auth.validation.emailTaken" });
        return;
      }
      const fields = getApiFieldErrors(error);
      (Object.keys(fields) as (keyof SignupValues)[]).forEach((f) => setError(f, { message: fields[f] }));
      setFormError(error);
    }
  });

  const fieldProps = (name: keyof SignupValues) => ({
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  });

  return (
    <div className="mx-auto max-w-md">
      {/* summary chip: their item ↔ their want */}
      <div className="flex items-center gap-3 rounded-full border border-border bg-surface py-1.5 pr-4 pl-1.5">
        <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-surface-muted">
          {draft.photo && (
            <Image src={draft.photo.src} alt="" fill sizes="36px" unoptimized={draft.photo.uploaded} className="object-cover" />
          )}
        </span>
        <span className="min-w-0 truncate text-subhead-strong text-text">{draft.title}</span>
        <ArrowLeftRight className="size-4 shrink-0 text-text-tertiary" strokeWidth={1.75} aria-label={t("account.for")} />
        <span className="min-w-0 truncate text-subhead-strong text-text">{wantLabel}</span>
      </div>

      <StepTitle className="mt-8">{t("account.title")}</StepTitle>

      <div className="mt-8">
        <GoogleButton />
      </div>

      <div className="my-6 flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="text-caption text-text-tertiary">{t("account.or")}</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form id={ONBOARDING_FORM_IDS.account} noValidate onSubmit={onSubmit} className="space-y-5">
        <div>
          <FieldLabel htmlFor={`${id}-name`}>{t("account.name")}</FieldLabel>
          <Input id={`${id}-name`} autoComplete="name" {...register("name")} {...fieldProps("name")} />
          <FieldError id={`${id}-name-error`}>{errors.name?.message}</FieldError>
        </div>

        <div>
          <FieldLabel htmlFor={`${id}-email`}>{t("account.email")}</FieldLabel>
          <Input id={`${id}-email`} type="email" autoComplete="email" inputMode="email" {...register("email")} {...fieldProps("email")} />
          <FieldError id={`${id}-email-error`}>{errors.email?.message}</FieldError>
        </div>

        <div>
          <FieldLabel htmlFor={`${id}-password`}>{t("account.password")}</FieldLabel>
          <PasswordInput id={`${id}-password`} autoComplete="new-password" {...register("password")} {...fieldProps("password")} />
          <PasswordChecklist password={password} />
          <FieldError id={`${id}-password-error`}>{errors.password?.message}</FieldError>
        </div>

        <div>
          <Controller
            control={control}
            name="terms"
            render={({ field }) => (
              <div className="flex items-start gap-3">
                <Checkbox
                  id={`${id}-terms`}
                  checked={field.value === true}
                  onCheckedChange={(v) => field.onChange(v === true)}
                  onBlur={field.onBlur}
                  aria-invalid={!!errors.terms}
                  aria-describedby={errors.terms ? `${id}-terms-error` : undefined}
                  className="mt-0.5"
                />
                <label htmlFor={`${id}-terms`} className="cursor-pointer text-subhead text-text">
                  {t("account.terms")}
                </label>
              </div>
            )}
          />
          <FieldError id={`${id}-terms-error`}>{errors.terms?.message}</FieldError>
        </div>

        <FormAlert>{formError ? errorMessage(formError) : null}</FormAlert>
      </form>

      <p className="mt-8 text-subhead text-text-secondary">
        {t("account.haveAccount")}{" "}
        <Link href={authLinks.login} className="text-subhead-strong text-text underline underline-offset-4">
          {t("account.login")}
        </Link>
      </p>
    </div>
  );
}
