"use client";

import { useTranslations } from "next-intl";
import { useCallback, useMemo } from "react";

import { getApiErrorMessage, type ApiErrorTexts } from "@/lib/api-error";

/**
 * `const errorMessage = useApiErrorMessage(); errorMessage(error)` gives the
 * error in the current language (network/timeout/429 texts are ours; backend
 * messages are passed through). Optional per-call fallback.
 */
export function useApiErrorMessage() {
  const t = useTranslations("common.errors");
  const texts = useMemo<ApiErrorTexts>(
    () => ({
      offline: t("offline"),
      timeout: t("timeout"),
      unavailable: t("unavailable"),
      rateLimited: (seconds) => (seconds ? t("rateLimitedFor", { seconds }) : t("rateLimited")),
      fallback: t("fallback"),
    }),
    [t],
  );
  return useCallback((error: unknown, fallback?: string) => getApiErrorMessage(error, texts, fallback), [texts]);
}
