"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { authLinks } from "@/constant/navigation";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { apiErrorMessageIncludes, getApiFieldErrors } from "@/lib/api-error";
import { nextPathFromLocation } from "@/lib/safe-redirect";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";
import { useLoginMutation, useResendVerifyCodeMutation } from "@/store/features/auth/auth-api";
import { useLazyGetMyProfileQuery } from "@/store/features/user/user-api";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";

/** Log-in form (MASTER.md §5 "Auth pages"), via the BFF so the refresh token stays in a cookie. */
export function LoginForm() {
  const id = useId();
  const router = useRouter();
  const t = useTranslations("auth.login");
  const errorMessage = useApiErrorMessage();
  /** Kept as the raw error so the message follows a language switch. */
  const [formError, setFormError] = useState<unknown>(null);
  const [login, { isLoading }] = useLoginMutation();
  const [resendVerifyCode] = useResendVerifyCodeMutation();
  const [loadProfile] = useLazyGetMyProfileQuery();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login(values).unwrap();
    } catch (error) {
      if (apiErrorMessageIncludes(error, "not verified")) {
        await resendVerifyCode({ email: values.email }).unwrap().catch(() => undefined);
        toast(t("unverified"));
        router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
        return;
      }
      const fields = getApiFieldErrors(error);
      (Object.keys(fields) as (keyof LoginValues)[]).forEach((field) => setError(field, { message: fields[field] }));
      setFormError(error);
      return;
    }

    // Greet by name; a profile failure must not block the login.
    const profile = await loadProfile(undefined, true).unwrap().catch(() => null);
    toast(profile?.name ? t("welcome", { name: profile.name.split(" ")[0] }) : t("welcomeNoName"));
    router.replace(nextPathFromLocation("/"));
    router.refresh();
  });

  const fieldProps = (name: keyof LoginValues) => ({
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  });

  return (
    <div>
      <h1 className="text-display text-text">{t("title")}</h1>
      <p className="mt-3 text-body text-text-secondary">{t("body")}</p>

      <div className="mt-10">
        <GoogleButton />
      </div>

      <div className="my-6 flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="font-mono text-micro text-text-tertiary uppercase">{t("or")}</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form noValidate onSubmit={onSubmit} className="space-y-5">
        <div>
          <FieldLabel htmlFor={`${id}-email`}>{t("email")}</FieldLabel>
          <Input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus
            {...register("email")}
            {...fieldProps("email")}
          />
          <FieldError id={`${id}-email-error`}>{errors.email?.message}</FieldError>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <FieldLabel htmlFor={`${id}-password`} className="mb-0">
              {t("password")}
            </FieldLabel>
            <Link href="/forgot-password" className="text-subhead-strong text-brand underline-offset-4 focus-visible:underline">
              {t("forgot")}
            </Link>
          </div>
          <PasswordInput id={`${id}-password`} autoComplete="current-password" {...register("password")} {...fieldProps("password")} />
          <FieldError id={`${id}-password-error`}>{errors.password?.message}</FieldError>
        </div>

        <FormAlert>{formError ? errorMessage(formError) : null}</FormAlert>

        <Button type="submit" block disabled={isLoading}>
          {isLoading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
          {isLoading ? t("submitting") : t("submit")}
        </Button>
      </form>

      <p className="mt-8 text-subhead text-text-secondary">
        {t("noAccount")}{" "}
        <Link href={authLinks.signup} className="text-subhead-strong text-text underline underline-offset-4">
          {t("createAccount")}
        </Link>
      </p>
    </div>
  );
}
