"use client";

import { Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Link } from "@/i18n/navigation";
import { RelativeTime } from "@/components/app/RelativeTime";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { StarDisplay } from "@/components/app/StarRating";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { appLinks } from "@/constant/app-navigation";
import { useFormat } from "@/hooks/use-format";
import type { ObjectId } from "@/store/api/api-types";
import { useGetMyRatingsQuery, useGetUserRatingsQuery } from "@/store/features/rating/rating-api";
import type { RatingsPage } from "@/store/features/rating/rating-types";

const PAGE_SIZE = 5;

/** Ratings received: summary, 5→1 distribution, paged list. `userId` omitted = me. */
export function RatingsSection({ userId }: { userId?: ObjectId }) {
  const t = useTranslations("profile.ratings");
  const tp = useTranslations("common.pagination");
  const [page, setPage] = useState(1);
  const mine = useGetMyRatingsQuery({ page, limit: PAGE_SIZE }, { skip: !!userId });
  const theirs = useGetUserRatingsQuery({ userId: userId ?? "", page, limit: PAGE_SIZE }, { skip: !userId });
  const { data, error, isLoading, isFetching, refetch } = userId ? theirs : mine;

  if (isLoading) return <ListSkeleton rows={2} />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data?.summary?.count) return <EmptyState icon={Star} title={t("noneTitle")} hint={t("noneHint")} />;

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]" aria-busy={isFetching}>
      <Summary data={data} />
      <div>
        <ul className="relative bolts bolts-sm divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
          {data.result.map((r) => (
            <li key={r._id} className="flex items-start gap-3 p-4">
              <Link href={appLinks.user(r.ratedBy._id)} className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand">
                <UserAvatar name={r.ratedBy.name} src={r.ratedBy.profile_image} size="md" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-subhead-strong text-text">{r.ratedBy.name}</span>
                  <StarDisplay value={r.rating} />
                </div>
                <p className="mt-0.5 truncate text-caption text-text-secondary">{t("forExchange", { offer: r.offer, want: r.want })}</p>
                <RelativeTime date={r.createdAt} className="mt-1 block font-mono text-micro text-text-tertiary uppercase" />
              </div>
            </li>
          ))}
        </ul>
        {data.meta.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              {tp("previous")}
            </Button>
            <span className="font-mono text-micro text-text-tertiary uppercase">
              {tp("pageOf", { page: data.meta.page, total: data.meta.totalPages })}
            </span>
            <Button variant="secondary" size="sm" disabled={page >= data.meta.totalPages} onClick={() => setPage((p) => p + 1)}>
              {tp("next")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function Summary({ data }: { data: RatingsPage }) {
  const t = useTranslations("profile.ratings");
  const f = useFormat();
  const { average, count, distribution } = data.summary;
  return (
    <div className="relative bolts h-fit rounded-card border border-border bg-surface p-5">
      <p className="text-[44px] leading-none font-bold tracking-[-0.05em] text-text">{f.rating(average)}</p>
      <div className="mt-2">
        <StarDisplay value={average} size="md" />
      </div>
      <p className="mt-1 font-mono text-micro text-text-tertiary uppercase">{t("count", { count })}</p>
      <ul className="mt-5 space-y-1.5">
        {(["5", "4", "3", "2", "1"] as const).map((star) => {
          const n = distribution[star] ?? 0;
          return (
            <li key={star} className="flex items-center gap-2 font-mono text-micro text-text-secondary">
              <span className="w-3">{f.number(Number(star))}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                <span className="block h-full rounded-full bg-text" style={{ width: `${count ? (n / count) * 100 : 0}%` }} />
              </span>
              <span className="w-6 text-right">{f.number(n)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
