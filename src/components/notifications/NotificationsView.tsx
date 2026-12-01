"use client";

import { BellOff, CheckCheck, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/app/PageHeader";
import { RelativeTime } from "@/components/app/RelativeTime";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { appLinks } from "@/constant/app-navigation";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { cn } from "@/lib/utils";
import {
  useDeleteNotificationMutation,
  useGetNotificationsInfiniteQuery,
  useMarkAllNotificationsSeenMutation,
  useMarkNotificationSeenMutation,
} from "@/store/features/notification/notification-api";
import type { AppNotification, NotificationType } from "@/store/features/notification/notification-types";

/** Filter order; labels are `notifications.filters.<value | "all">`. */
const FILTERS = [undefined, "BOND_MATCH", "BOND_LINK_CREATED", "BOND_LINK_COMPLETED", "RATING"] as const satisfies readonly (NotificationType | undefined)[];

/** Where a notification leads (API_WEBSITE.md §11 redirectId). */
export function notificationHref(n: AppNotification): string | null {
  switch (n.type) {
    case "BOND_MATCH":
      return n.redirectId ? appLinks.request(n.redirectId) : "/requests";
    case "BOND_REQUEST_EXPIRED":
      return "/requests?status=expired";
    case "BOND_LINK_CREATED":
    case "BOND_LINK_COMPLETED":
    case "BOND_LINK_CANCELED":
    case "RATING":
      return n.redirectId ? appLinks.bond(n.redirectId) : "/bonds";
    default:
      return null;
  }
}

export function NotificationsView() {
  const t = useTranslations("notifications");
  const tc = useTranslations("common.actions");
  const errorMessage = useApiErrorMessage();
  const [type, setType] = useState<NotificationType | undefined>(undefined);
  const { data, error, isLoading, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useGetNotificationsInfiniteQuery({ type });
  const [markAll, markAllState] = useMarkAllNotificationsSeenMutation();
  const [markSeen] = useMarkNotificationSeenMutation();
  const [remove] = useDeleteNotificationMutation();

  const items = data?.pages.flatMap((p) => p.result) ?? [];
  const unseen = data?.pages[0]?.meta.unseenCount ?? 0;

  return (
    <>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("body")}
        actions={
          <Button
            variant="secondary"
            disabled={!unseen || markAllState.isLoading}
            onClick={async () => {
              try {
                await markAll().unwrap();
                toast(t("marked"));
              } catch (err) {
                toast(errorMessage(err));
              }
            }}
          >
            <CheckCheck strokeWidth={1.75} />
            {t("markAll")}
          </Button>
        }
      />

      <div role="group" aria-label={t("filtersLabel")} className="-mx-1 mt-8 overflow-x-auto scrollbar-none">
        <div className="flex w-max gap-1.5 px-1">
          {FILTERS.map((value) => (
            <button
              key={value ?? "all"}
              type="button"
              aria-pressed={type === value}
              onClick={() => setType(value)}
              className={cn(
                "h-9 cursor-pointer rounded-full px-4 text-subhead-strong outline-none focus-visible:ring-2 focus-visible:ring-brand",
                type === value ? "bg-primary text-on-primary" : "bg-surface-muted text-text-secondary",
              )}
            >
              {t(`filters.${value ?? "all"}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {isLoading ? (
          <ListSkeleton rows={4} />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !items.length ? (
          <EmptyState icon={BellOff} title={t("empty.title")} hint={t("empty.hint")} />
        ) : (
          <>
            <ul className="relative bolts bolts-sm divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
              {items.map((n) => {
                const href = notificationHref(n);
                const body = (
                  <>
                    <span className="flex items-center gap-2">
                      {!n.isSeen && <span aria-label={t("unseen")} className="size-2 shrink-0 rounded-full bg-brand" />}
                      <span className={cn("text-subhead-strong", n.isSeen ? "text-text-secondary" : "text-text")}>{n.title}</span>
                    </span>
                    <span className="mt-0.5 block text-subhead text-text-secondary">{n.message}</span>
                    <RelativeTime date={n.createdAt} className="mt-1 block font-mono text-micro text-text-tertiary uppercase" />
                  </>
                );
                return (
                  <li key={n._id} className="flex items-start gap-2 p-4">
                    {href ? (
                      <Link
                        href={href}
                        onClick={() => !n.isSeen && void markSeen(n._id)}
                        className="min-w-0 flex-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        {body}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => !n.isSeen && void markSeen(n._id)}
                        className="min-w-0 flex-1 cursor-pointer rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        {body}
                      </button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("delete")}
                      onClick={() => remove(n._id).unwrap().catch((err) => toast(errorMessage(err)))}
                    >
                      <Trash2 strokeWidth={1.75} />
                    </Button>
                  </li>
                );
              })}
            </ul>
            {hasNextPage && (
              <div className="mt-6 flex justify-center">
                <Button variant="secondary" disabled={isFetchingNextPage} onClick={() => void fetchNextPage()}>
                  {tc("loadMore")}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
