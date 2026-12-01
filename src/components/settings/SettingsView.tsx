"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { useRouter } from "@/i18n/navigation";
import { PasswordChecklist } from "@/components/auth/PasswordChecklist";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { PageHeader } from "@/components/app/PageHeader";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { useChangePasswordMutation } from "@/store/features/auth/auth-api";
import { useLogout } from "@/store/features/auth/use-logout";
import { useCreateFeedbackMutation } from "@/store/features/support/support-api";
import { useCurrentUser } from "@/store/features/user/use-current-user";
import { useDeleteAccountMutation } from "@/store/features/user/user-api";

function Card({ title, body, children, danger }: { title: string; body: string; children: React.ReactNode; danger?: boolean }) {
  return (
    <section className={danger ? "relative bolts rounded-card border border-danger/30 bg-surface p-5 sm:p-7" : "relative bolts rounded-card border border-border bg-surface p-5 sm:p-7"}>
      <h2 className="text-title2 text-text">{title}</h2>
      <p className="mt-1 text-subhead text-text-secondary">{body}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function SettingsView() {
  const t = useTranslations("settings.page");
  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("body")} />
      <div className="mt-8 space-y-6">
        <ChangePassword />
        <Feedback />
        <DeleteAccount />
      </div>
    </>
  );
}

const changeSchema = z
  .object({ oldPassword: z.string().min(1, "settings.password.currentRequired") })
  .and(resetPasswordSchema);
type ChangeValues = z.infer<typeof changeSchema>;

function ChangePassword() {
  const id = useId();
  const t = useTranslations("settings.password");
  const errorMessage = useApiErrorMessage();
  const [changePassword, { isLoading, error, reset: resetMutation }] = useChangePasswordMutation();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangeValues>({
    resolver: zodResolver(changeSchema),
    mode: "onTouched",
    defaultValues: { oldPassword: "", password: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "password" }) ?? "";

  return (
    <Card title={t("title")} body={t("body")}>
      <form
        noValidate
        className="grid max-w-md gap-4"
        onSubmit={handleSubmit(async (v) => {
          try {
            await changePassword({ oldPassword: v.oldPassword, newPassword: v.password, confirmNewPassword: v.confirmPassword }).unwrap();
            reset();
            resetMutation();
            toast(t("done"));
          } catch {
            // shown below
          }
        })}
      >
        <div>
          <FieldLabel htmlFor={`${id}-old`}>{t("current")}</FieldLabel>
          <PasswordInput id={`${id}-old`} autoComplete="current-password" aria-invalid={!!errors.oldPassword} {...register("oldPassword")} />
          <FieldError>{errors.oldPassword?.message}</FieldError>
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-new`}>{t("next")}</FieldLabel>
          <PasswordInput id={`${id}-new`} autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
          <PasswordChecklist password={password} />
          <FieldError>{errors.password?.message}</FieldError>
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-confirm`}>{t("confirm")}</FieldLabel>
          <PasswordInput id={`${id}-confirm`} autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
          <FieldError>{errors.confirmPassword?.message}</FieldError>
        </div>
        <FormAlert>{error ? errorMessage(error) : null}</FormAlert>
        <Button type="submit" disabled={isLoading} className="w-fit">
          {isLoading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
          {isLoading ? t("submitting") : t("submit")}
        </Button>
      </form>
    </Card>
  );
}

function Feedback() {
  const id = useId();
  const t = useTranslations("settings.feedback");
  const errorMessage = useApiErrorMessage();
  const { profile } = useCurrentUser();
  const [name, setName] = useState(profile?.name ?? "");
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [createFeedback, { isLoading, error }] = useCreateFeedbackMutation();

  return (
    <Card title={t("title")} body={t("body")}>
      <form
        noValidate
        className="grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (message.trim().length < 5) return setFieldError("settings.feedback.required");
          setFieldError(null);
          try {
            await createFeedback({ name: name.trim() || t("defaultName"), description: message.trim() }).unwrap();
            setMessage("");
            toast(t("done"));
          } catch {
            // shown below
          }
        }}
      >
        <div className="max-w-md">
          <FieldLabel htmlFor={`${id}-name`}>{t("name")}</FieldLabel>
          <Input id={`${id}-name`} value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-message`}>{t("message")}</FieldLabel>
          <Textarea
            id={`${id}-message`}
            value={message}
            maxLength={2000}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={!!fieldError}
            aria-describedby={fieldError ? `${id}-message-error` : undefined}
          />
          <FieldError id={`${id}-message-error`}>{fieldError}</FieldError>
        </div>
        <FormAlert>{error ? errorMessage(error) : null}</FormAlert>
        <Button type="submit" disabled={isLoading} className="w-fit">
          {isLoading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
          {isLoading ? t("submitting") : t("submit")}
        </Button>
      </form>
    </Card>
  );
}

function DeleteAccount() {
  const id = useId();
  const t = useTranslations("settings.danger");
  const errorMessage = useApiErrorMessage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [deleteAccount, { isLoading, error, reset }] = useDeleteAccountMutation();
  const { logout } = useLogout();

  return (
    <Card title={t("title")} body={t("body")} danger>
      <Button variant="secondary" className="text-danger" onClick={() => setOpen(true)}>
        {t("button")}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) {
            setPassword("");
            reset();
          }
        }}
        title={t("confirmTitle")}
        description={t("confirmBody")}
        confirmLabel={t("confirm")}
        destructive
        loading={isLoading}
        onConfirm={async () => {
          if (!password) return;
          try {
            await deleteAccount({ password }).unwrap();
            await logout();
            toast(t("done"));
            router.replace("/");
          } catch {
            // shown in the dialog
          }
        }}
      >
        <FieldLabel htmlFor={`${id}-pw`}>{t("password")}</FieldLabel>
        <PasswordInput id={`${id}-pw`} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <FormAlert className="mt-3">{error ? errorMessage(error) : null}</FormAlert>
      </ConfirmDialog>
    </Card>
  );
}
