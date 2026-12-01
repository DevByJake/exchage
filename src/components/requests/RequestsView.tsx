"use client";

import { ListChecks, Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/app/PageHeader";
import { Pagination } from "@/components/app/Pagination";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { UrlTabs } from "@/components/app/UrlTabs";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/skeleton";
import { appLinks } from "@/constant/app-navigation";
import { useGetMyBondRequestsQuery } from "@/store/features/bond-request/bond-request-api";
import type { BondRequestStatus } from "@/store/features/bond-request/bond-request-types";
import { RequestCard } from "./RequestCard";

/** Tab order; labels are `requests.list.tabs.<value | "all">`. */
const TABS = [undefined, "waiting_for_link", "linked", "expired"] as const;

export function RequestsView({ status, page }: { status?: BondRequestStatus; page: number }) {
  const t = useTranslations("requests.list");
  const { data, error, isLoading, isFetching, refetch } = useGetMyBondRequestsQuery({ status, page, limit: 10 });
  const tabs = TABS.map((value) => ({ value, label: t(`tabs.${value ?? "all"}`) }));

  const newButton = (
    <Button asChild>
      <Link href={appLinks.newRequest}>
        <Plus strokeWidth={1.75} />
        {t("newRequest")}
      </Link>
    </Button>
  );

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("body")} actions={newButton} />
      <div className="mt-8">
        <UrlTabs basePath="/requests" param="status" value={status} options={tabs} label={t("tabsLabel")} />
      </div>
      <div className="mt-6" aria-busy={isFetching}>
        {isLoading ? (
          <ListSkeleton rows={3} />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !data?.result.length ? (
          <EmptyState icon={ListChecks} title={t("empty.title")} hint={t("empty.hint")} action={newButton} />
        ) : (
          <>
            <ul className="grid gap-3">
              {data.result.map((r) => (
                <li key={r._id}>
                  <RequestCard request={r} />
                </li>
              ))}
            </ul>
            <Pagination meta={data.meta} basePath="/requests" params={{ status }} />
          </>
        )}
      </div>
    </>
  );
}
