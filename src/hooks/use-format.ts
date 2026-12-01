"use client";

import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

import { formatDate, formatDateTime, formatNumber, formatRating, formatRelative, formatTime } from "@/lib/format";

/**
 * Formatting bound to the current language (MASTER.md §4d):
 * `const f = useFormat(); f.date(iso)`, `f.relative(iso)`, `f.distance(km)`.
 */
export function useFormat() {
  const locale = useLocale();
  const t = useTranslations("common");
  return useMemo(
    () => ({
      locale,
      date: (d: string | Date) => formatDate(d, locale),
      dateTime: (d: string | Date) => formatDateTime(d, locale),
      time: (d: string | Date) => formatTime(d, locale),
      relative: (d: string | Date, now?: number) => formatRelative(d, locale, now) ?? t("time.justNow"),
      number: (n: number, digits = 0) => formatNumber(n, locale, digits),
      rating: (average: number) => formatRating(average, locale),
      distance: (km: number) =>
        km < 1 ? t("distance.under1") : t("distance.away", { km: formatNumber(km < 10 ? km : Math.round(km), locale, km < 10 ? 1 : 0) }),
    }),
    [locale, t],
  );
}
