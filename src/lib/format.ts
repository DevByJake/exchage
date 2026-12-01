import { intlLocale, type Locale } from "@/i18n/routing";

/**
 * Locale-aware display formatting (MASTER.md §4d). Components use the
 * `useFormat()` hook; these pure functions take the locale explicitly.
 * Bangla gets Bengali digits from Intl automatically.
 */

const cache = new Map<string, Intl.DateTimeFormat | Intl.RelativeTimeFormat | Intl.NumberFormat>();
function cached<T extends Intl.DateTimeFormat | Intl.RelativeTimeFormat | Intl.NumberFormat>(key: string, make: () => T): T {
  let f = cache.get(key) as T | undefined;
  if (!f) cache.set(key, (f = make()));
  return f;
}

const dateFmt = (l: Locale) => cached(`d:${l}`, () => new Intl.DateTimeFormat(intlLocale[l], { day: "numeric", month: "short", year: "numeric" }));
const dateTimeFmt = (l: Locale) =>
  cached(`dt:${l}`, () => new Intl.DateTimeFormat(intlLocale[l], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }));
const timeFmt = (l: Locale) => cached(`t:${l}`, () => new Intl.DateTimeFormat(intlLocale[l], { hour: "numeric", minute: "2-digit" }));
const relativeFmt = (l: Locale) => cached(`r:${l}`, () => new Intl.RelativeTimeFormat(intlLocale[l], { numeric: "auto" }));
const numberFmt = (l: Locale, digits: number) =>
  cached(`n:${l}:${digits}`, () => new Intl.NumberFormat(intlLocale[l], { minimumFractionDigits: digits, maximumFractionDigits: digits }));

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

/** `null` when under 45 s (the caller shows its translated "just now"). */
export function formatRelative(date: string | Date, locale: Locale, now = Date.now()): string | null {
  const seconds = Math.round((new Date(date).getTime() - now) / 1000);
  if (Math.abs(seconds) < 45) return null;
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size || unit === "minute") return relativeFmt(locale).format(Math.round(seconds / size), unit);
  }
  return null;
}

export const formatDate = (date: string | Date, locale: Locale) => dateFmt(locale).format(new Date(date));
export const formatDateTime = (date: string | Date, locale: Locale) => dateTimeFmt(locale).format(new Date(date));
export const formatTime = (date: string | Date, locale: Locale) => timeFmt(locale).format(new Date(date));
export const formatNumber = (n: number, locale: Locale, digits = 0) => numberFmt(locale, digits).format(n);

/** One decimal, e.g. "4.5" / "৪.৫". */
export const formatRating = (average: number, locale: Locale) => formatNumber(Math.round(average * 10) / 10, locale, 1);

/** "2026-05-01" for <input type="date"> from an ISO string (machine format, never localized). */
export const toDateInputValue = (iso?: string | null) => (iso ? new Date(iso).toISOString().slice(0, 10) : "");

export const firstName = (name?: string | null) => (name ?? "").trim().split(/\s+/)[0] ?? "";
