"use client";

import { ArrowRight, Link2, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { StatusChip, type ChipTone } from "@/components/app/StatusChip";
import { appLinks } from "@/constant/app-navigation";
import { useFormat } from "@/hooks/use-format";
import type { BondRequestStatus, MyBondRequest } from "@/store/features/bond-request/bond-request-types";

export const requestStatusTone: Record<BondRequestStatus, ChipTone> = {
  waiting_for_link: "success",
  linked: "ink",
  expired: "warning",
  cancelled: "neutral",
};

/** A bond request in a list: offer → want, status, radius, expiry, linked bond. */
export function RequestCard({ request }: { request: MyBondRequest }) {
  const t = useTranslations("requests");
  const f = useFormat();
  return (
    <article className="bolts relative rounded-card border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusChip tone={requestStatusTone[request.status]}>{t(`status.${request.status}`)}</StatusChip>
        {request.isPause && <StatusChip>{t("card.paused")}</StatusChip>}
      </div>

      <h3 className="mt-3 grid gap-1 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-3">
        <span className="min-w-0">
          <span className="block font-mono text-micro text-text-tertiary uppercase">{t("card.offers")}</span>
          <Link
            href={appLinks.request(request._id)}
            className="block truncate text-body-strong text-text outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-brand"
          >
            {request.offer}
          </Link>
        </span>
        <ArrowRight aria-hidden="true" className="hidden size-4 text-text-tertiary sm:block" strokeWidth={1.75} />
        <span className="min-w-0">
          <span className="block font-mono text-micro text-text-tertiary uppercase">{t("card.wants")}</span>
          <span className="block truncate text-body-strong text-text">{request.want}</span>
        </span>
      </h3>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-caption text-text-secondary">
        <span className="flex items-center gap-1">
          <MapPin className="size-3.5" strokeWidth={1.75} />
          {t("card.radius", { km: request.radius })}
        </span>
        {request.status !== "linked" && (
          <span suppressHydrationWarning>{t("card.expires", { when: f.relative(request.expiresAt) })}</span>
        )}
        {request.bondLink && (
          <span className="relative z-10 flex items-center gap-1">
            <Link2 className="size-3.5" strokeWidth={1.75} />
            <Link href={appLinks.bond(request.bondLink._id)} className="text-text underline underline-offset-4">
              {request.bondLink.name}
            </Link>
          </span>
        )}
      </div>
    </article>
  );
}
