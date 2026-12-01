"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { authLinks } from "@/constant/navigation";
import { VerifyEmailForm } from "./VerifyEmailForm";

/** /verify-email page body (MASTER.md §5): verify, then land on the home page logged in. */
export function VerifyEmailPanel({ email }: { email: string }) {
  const router = useRouter();
  const t = useTranslations("auth.verify");

  const onVerified = useCallback(() => {
    toast(t("success"));
    router.replace("/");
    router.refresh();
  }, [router, t]);

  return (
    <div>
      <h1 className="text-display text-text">{t("title")}</h1>
      <p className="mt-3 text-body text-text-secondary">{t("body", { email })}</p>
      <div className="mt-10">
        <VerifyEmailForm email={email} onVerified={onVerified} onChangeEmail={() => router.push(authLinks.login)} />
      </div>
    </div>
  );
}
