"use client";

import { Check, ChevronDown, Languages, LoaderCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { DropdownMenu } from "radix-ui";
import { useTransition } from "react";

import { usePathname, useRouter } from "@/i18n/navigation";
import { localeNames, routing, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Language picker (MASTER.md §4d). Switching is a client-side navigation to the
 * same page in the new locale: no full reload, query string and scroll kept.
 * The cookie is written first so the proxy honours the choice on the next
 * request (otherwise leaving /es for / would bounce back to Spanish).
 */
export function LanguageSwitcher({ variant = "compact", className }: { variant?: "compact" | "row"; className?: string }) {
  const t = useTranslations("common.language");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const choose = (next: Locale) => {
    if (next === locale) return;
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
    const query = Object.fromEntries(new URLSearchParams(window.location.search));
    startTransition(() => router.replace({ pathname, query }, { locale: next, scroll: false }));
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`${t("change")}: ${localeNames[locale]}`}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface text-text outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-[0.98] data-[state=open]:border-text",
          variant === "compact" ? "h-9 px-3 text-caption font-semibold" : "h-10 px-3.5 text-subhead-strong",
          className,
        )}
      >
        {pending ? <LoaderCircle className="size-3.5 animate-spin" strokeWidth={2} /> : <Languages className="size-3.5" strokeWidth={1.75} />}
        {variant === "compact" ? <span className="uppercase">{locale}</span> : <span>{localeNames[locale]}</span>}
        <ChevronDown className="size-3.5 text-text-tertiary" strokeWidth={1.75} />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="relative bolts bolts-sm z-[60] min-w-44 rounded-card border border-border bg-surface p-1.5 duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1"
        >
          <DropdownMenu.Label className="px-2.5 pt-1.5 pb-1 font-mono text-micro text-text-tertiary uppercase">{t("label")}</DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={locale} onValueChange={(v) => choose(v as Locale)}>
            {routing.locales.map((l) => (
              <DropdownMenu.RadioItem
                key={l}
                value={l}
                lang={l}
                className="flex h-11 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-subhead-strong text-text outline-none data-[highlighted]:bg-surface-muted"
              >
                <span className="flex-1">{localeNames[l]}</span>
                <span className="font-mono text-micro text-text-tertiary uppercase">{l}</span>
                <DropdownMenu.ItemIndicator>
                  <Check className="size-4" strokeWidth={2} />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/** "Language ⌄" settings row for menus and the app sidebar (label styled by the caller). */
export function LanguageSetting({ className, labelClassName }: { className?: string; labelClassName?: string }) {
  const t = useTranslations("common.language");
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <span className={labelClassName}>{t("label")}</span>
      <LanguageSwitcher variant="row" />
    </div>
  );
}
