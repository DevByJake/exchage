"use client";

import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { appLinks } from "@/constant/app-navigation";
import { useFormat } from "@/hooks/use-format";
import { cn } from "@/lib/utils";
import { useAppBadges } from "@/store/features/realtime/use-app-badges";

/** Bell with a live unseen count (marketing header + mobile app bar). */
export function NotificationBell({ className }: { className?: string }) {
  const t = useTranslations("app.bell");
  const { unseenNotifications } = useAppBadges();
  const label = unseenNotifications ? t("labelUnseen", { count: unseenNotifications }) : t("label");

  return (
    <Link
      href={appLinks.notifications}
      aria-label={label}
      className={cn(
        "relative grid size-11 place-items-center rounded-full text-text outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-[0.94]",
        className,
      )}
    >
      <Bell className="size-5" strokeWidth={1.75} />
      {unseenNotifications > 0 && <CountBadge count={unseenNotifications} className="absolute top-1.5 right-1.5" />}
    </Link>
  );
}

/** Small count pill; digits follow the language (Bengali digits in Bangla). */
export function CountBadge({ count, className }: { count: number; className?: string }) {
  const f = useFormat();
  return (
    <span
      aria-hidden="true"
      className={cn("grid h-4.5 min-w-4.5 place-items-center rounded-full bg-brand px-1 font-mono text-[10px] leading-none text-on-primary", className)}
    >
      {count > 99 ? `${f.number(99)}+` : f.number(count)}
    </span>
  );
}
