"use client";

import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { useLogoutMutation } from "./auth-api";

/** Logs out (clears the cookie, the in-memory token and every cached response), then re-renders server components. */
export function useLogout() {
  const router = useRouter();
  const t = useTranslations("app.account");
  const [logout, { isLoading }] = useLogoutMutation();

  const run = useCallback(async () => {
    await logout().unwrap().catch(() => undefined); // local session ends regardless (see auth-api)
    toast(t("loggedOut"));
    router.refresh();
  }, [logout, router, t]);

  return { logout: run, isLoggingOut: isLoading };
}
