
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { site } from "@/constant/site";
import { cn } from "@/lib/utils";

/** Brand mark: three people linked in a ring. Ink square, one green node. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-7", className)}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <circle cx="16" cy="16.5" r="7" fill="none" strokeWidth="1.75" className="stroke-on-primary/40" />
      <circle cx="16" cy="9.5" r="2.75" className="fill-on-primary" />
      <circle cx="22.06" cy="20" r="2.75" className="fill-on-primary" />
      <circle cx="9.94" cy="20" r="2.75" className="fill-success" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  const t = useTranslations("layout");
  return (
    <Link
      href="/"
      aria-label={t("logoHome", { name: site.name })}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand",
        className,
      )}
    >
      <LogoMark />
      <span className="text-[17px] font-bold tracking-[-0.045em] text-text">{site.name}</span>
    </Link>
  );
}
