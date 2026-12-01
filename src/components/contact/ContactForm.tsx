"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { contactSchema, type ContactValues } from "@/lib/validations/contact";
import { useContactUsMutation } from "@/store/features/support/support-api";
import { useCurrentUser } from "@/store/features/user/use-current-user";

/** Public contact form → `POST /contact-us` (rate limited server-side to 5/hour). */
export function ContactForm() {
  const t = useTranslations("contact.form");
  const errorMessage = useApiErrorMessage();
  const id = useId();
  const { profile } = useCurrentUser();
  const [send, { isLoading, isSuccess, error, reset: resetMutation }] = useContactUsMutation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    // Members don't retype what we already know.
    values: profile ? { name: profile.name, email: profile.email, phone: profile.phone ?? "", message: "" } : undefined,
    resetOptions: { keepDirtyValues: true },
  });

  if (isSuccess) {
    return (
      <div role="status" className="relative bolts flex flex-col items-start gap-4 rounded-card border border-border bg-surface p-6">
        <CircleCheck className="size-6 text-success" strokeWidth={1.75} />
        <p className="text-body-strong text-text">{t("done")}</p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            reset({ name: profile?.name ?? "", email: profile?.email ?? "", phone: profile?.phone ?? "", message: "" });
            resetMutation();
          }}
        >
          {t("again")}
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (v) => {
        try {
          await send({ name: v.name, email: v.email, phone: v.phone || undefined, message: v.message }).unwrap();
        } catch {
          /* shown in FormAlert */
        }
      })}
      className="relative bolts space-y-5 rounded-card border border-border bg-surface p-5 md:p-7"
    >
      <FormAlert>{error ? errorMessage(error) : null}</FormAlert>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor={`${id}-name`}>{t("name")}</FieldLabel>
          <Input id={`${id}-name`} autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
          <FieldError>{errors.name?.message}</FieldError>
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-email`}>{t("email")}</FieldLabel>
          <Input id={`${id}-email`} type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
          <FieldError>{errors.email?.message}</FieldError>
        </div>
      </div>
      <div>
        <FieldLabel htmlFor={`${id}-phone`}>{t("phone")}</FieldLabel>
        <Input id={`${id}-phone`} type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />
        <FieldError>{errors.phone?.message}</FieldError>
      </div>
      <div>
        <FieldLabel htmlFor={`${id}-message`}>{t("message")}</FieldLabel>
        <Textarea id={`${id}-message`} rows={6} aria-invalid={!!errors.message} {...register("message")} />
        <FieldError>{errors.message?.message}</FieldError>
      </div>
      <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
        {isLoading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
        {isLoading ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}
