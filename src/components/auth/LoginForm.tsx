"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { loginContent } from "@/constant/auth-content";
import { authLinks } from "@/constant/navigation";
import { logIn } from "@/lib/auth";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";
import { GoogleButton } from "./GoogleButton";
import { PasswordInput } from "./PasswordInput";

/** Log-in form (MASTER.md §5 "Auth pages"). Mock submit via lib/auth. */
export function LoginForm() {
  const id = useId();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setFormError(null);
    const result = await logIn({ email, password });
    if (!result.ok) return setFormError(result.error);
    toast(loginContent.welcome(result.name));
    router.push("/");
  });

  const fieldProps = (name: "email" | "password") => ({
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  });

  return (
    <div>
      <h1 className="text-display text-text">{loginContent.title}</h1>
      <p className="mt-3 text-body text-text-secondary">{loginContent.body}</p>

      <div className="mt-10">
        <GoogleButton />
      </div>

      <div className="my-6 flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="font-mono text-micro text-text-tertiary uppercase">{loginContent.or}</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form noValidate onSubmit={onSubmit} className="space-y-5">
        <div>
          <FieldLabel htmlFor={`${id}-email`}>{loginContent.email}</FieldLabel>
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
              {loginContent.password}
            </FieldLabel>
            <Link href="/forgot-password" className="text-subhead-strong text-brand underline-offset-4 focus-visible:underline">
              {loginContent.forgot}
            </Link>
          </div>
          <PasswordInput id={`${id}-password`} autoComplete="current-password" {...register("password")} {...fieldProps("password")} />
          <FieldError id={`${id}-password-error`}>{errors.password?.message}</FieldError>
        </div>

        <Controller
          control={control}
          name="remember"
          render={({ field }) => (
            <div className="flex items-center gap-3">
              <Checkbox id={`${id}-remember`} checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} onBlur={field.onBlur} />
              <label htmlFor={`${id}-remember`} className="cursor-pointer text-subhead text-text">
                {loginContent.remember}
              </label>
            </div>
          )}
        />

        {formError && (
          <p role="alert" className="rounded-md border border-danger/30 bg-danger/5 px-4 py-3 text-subhead text-danger">
            {formError}
          </p>
        )}

        <Button type="submit" block disabled={isSubmitting}>
          {isSubmitting && <LoaderCircle className="animate-spin" strokeWidth={2} />}
          {isSubmitting ? loginContent.submitting : loginContent.submit}
        </Button>
      </form>

      <p className="mt-8 text-subhead text-text-secondary">
        {loginContent.noAccount}{" "}
        <Link href={authLinks.signup} className="text-subhead-strong text-text underline underline-offset-4">
          {loginContent.createAccount}
        </Link>
      </p>
    </div>
  );
}
