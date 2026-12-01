"use client";

import Image from "next/image";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftRight, Check } from "lucide-react";
import { useId, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { GoogleButton } from "@/components/auth/GoogleButton";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { categories } from "@/constant/mock-items";
import { authLinks } from "@/constant/navigation";
import { accountStep } from "@/constant/onboarding-content";
import { signUp } from "@/lib/auth";
import type { OnboardingDraft } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import { passwordRules, signupSchema, type SignupValues } from "@/lib/validations/auth";
import { StepTitle } from "../StepTitle";

export const ACCOUNT_FORM_ID = "onboarding-account-form";

/**
 * Account creation (MASTER.md §5 step 10). The bottom bar's primary button submits
 * this form via the `form` attribute; submitting state is reported up.
 */
export function AccountStep({
  draft,
  onSubmittingChange,
  onSuccess,
}: {
  draft: OnboardingDraft;
  onSubmittingChange: (submitting: boolean) => void;
  onSuccess: (name: string) => void;
}) {
  const id = useId();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", terms: false as unknown as true },
  });
  const password = useWatch({ control, name: "password" }) ?? "";
  const wantLabel = draft.wantText.trim() || categories.find((c) => c.value === draft.wantCategory)?.label || "";

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    setFormError(null);
    onSubmittingChange(true);
    const result = await signUp({ name, email, password });
    onSubmittingChange(false);
    if (result.ok) onSuccess(result.name);
    else setFormError(result.error);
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
        <ArrowLeftRight className="size-4 shrink-0 text-text-tertiary" strokeWidth={1.75} aria-label="for" />
        <span className="min-w-0 truncate text-subhead-strong text-text">{wantLabel}</span>
      </div>

      <StepTitle className="mt-8">{accountStep.title}</StepTitle>

      <div className="mt-8">
        <GoogleButton />
      </div>

      <div className="my-6 flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="text-caption text-text-tertiary">{accountStep.or}</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form id={ACCOUNT_FORM_ID} noValidate onSubmit={onSubmit} className="space-y-5">
        <div>
          <FieldLabel htmlFor={`${id}-name`}>{accountStep.name}</FieldLabel>
          <Input id={`${id}-name`} autoComplete="name" {...register("name")} {...fieldProps("name")} />
          <FieldError id={`${id}-name-error`}>{errors.name?.message}</FieldError>
        </div>

        <div>
          <FieldLabel htmlFor={`${id}-email`}>{accountStep.email}</FieldLabel>
          <Input id={`${id}-email`} type="email" autoComplete="email" inputMode="email" {...register("email")} {...fieldProps("email")} />
          <FieldError id={`${id}-email-error`}>{errors.email?.message}</FieldError>
        </div>

        <div>
          <FieldLabel htmlFor={`${id}-password`}>{accountStep.password}</FieldLabel>
          <PasswordInput id={`${id}-password`} autoComplete="new-password" {...register("password")} {...fieldProps("password")} />
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-3" aria-label="Password requirements">
            {accountStep.rules.map((rule, i) => {
              const ok = passwordRules[i](password);
              return (
                <li key={rule} className={cn("flex items-center gap-1.5 text-caption", ok ? "text-success-text" : "text-text-tertiary")}>
                  <Check className="size-3.5 shrink-0" strokeWidth={ok ? 2.5 : 1.75} />
                  {rule}
                </li>
              );
            })}
          </ul>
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
                  {accountStep.terms}
                </label>
              </div>
            )}
          />
          <FieldError id={`${id}-terms-error`}>{errors.terms?.message}</FieldError>
        </div>

        {formError && (
          <p role="alert" className="rounded-md border border-danger/30 bg-danger/5 px-4 py-3 text-subhead text-danger">
            {formError}
          </p>
        )}
      </form>

      <p className="mt-8 text-subhead text-text-secondary">
        {accountStep.haveAccount}{" "}
        <Link href={authLinks.login} className="text-subhead-strong text-text underline underline-offset-4">
          {accountStep.login}
        </Link>
      </p>
    </div>
  );
}
