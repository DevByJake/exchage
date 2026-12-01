"use client";

import { Link2, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { Link, useRouter } from "@/i18n/navigation";
import { PageHeader } from "@/components/app/PageHeader";
import { Pagination } from "@/components/app/Pagination";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { StatusChip, type ChipTone } from "@/components/app/StatusChip";
import { UrlTabs } from "@/components/app/UrlTabs";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Input } from "@/components/ui/input";
import { ListSkeleton } from "@/components/ui/skeleton";
import { appLinks } from "@/constant/app-navigation";
import { useGetMyBondLinksQuery } from "@/store/features/bond-link/bond-link-api";
import type { BondLink, BondLinkStatus } from "@/store/features/bond-link/bond-link-types";

export const bondLinkStatusTone: Record<BondLinkStatus, ChipTone> = { Ongoing: "ink", Completed: "success", Canceled: "neutral" };

/** Tab order; labels are `bonds.list.tabs.<value | "all">`. */
const TABS = [undefined, "Ongoing", "Completed", "Canceled"] as const;

export function BondsView({ status, page, q }: { status?: BondLinkStatus; page: number; q?: string }) {
  const t = useTranslations("bonds.list");
  const id = useId();
  const router = useRouter();
  const tabs = TABS.map((value) => ({ value, label: t(`tabs.${value ?? "all"}`) }));
  const [search, setSearch] = useState(q ?? "");
  const { data, error, isLoading, isFetching, refetch } = useGetMyBondLinksQuery({ status, page, limit: 10, searchTerm: q });

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search.trim()) params.set("q", search.trim());
    router.push(`/bonds${params.size ? `?${params}` : ""}`);
  };

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} description={t("body")} />
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <UrlTabs basePath="/bonds" param="status" value={status} options={tabs} extraParams={{ q }} label={t("tabsLabel")} />
        <form role="search" onSubmit={submitSearch} className="relative md:w-72">
          <label htmlFor={`${id}-q`} className="sr-only">
            {t("search")}
          </label>
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-text-tertiary" strokeWidth={1.75} />
          <Input id={`${id}-q`} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("search")} className="h-11 pl-10" />
        </form>
      </div>

      <div className="mt-6" aria-busy={isFetching}>
        {isLoading ? (
          <ListSkeleton rows={3} />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !data?.result.length ? (
          <EmptyState icon={Link2} title={t("empty.title")} hint={t("empty.hint")} />
        ) : (
          <>
            <ul className="grid gap-3 md:grid-cols-2">
              {data.result.map((b) => (
                <li key={b._id}>
                  <BondLinkCard bond={b} />
                </li>
              ))}
            </ul>
            <Pagination meta={data.meta} basePath="/bonds" params={{ status, q }} />
          </>
        )}
      </div>
    </>
  );
}

export function BondLinkCard({ bond }: { bond: BondLink }) {
  const t = useTranslations("bonds");
  return (
    <article className="bolts relative rounded-card border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <StatusChip tone={bondLinkStatusTone[bond.status]}>{t(`status.${bond.status}`)}</StatusChip>
        {bond.status === "Ongoing" && (
          <span className="font-mono text-micro text-text-tertiary uppercase">{t("list.progress", { done: bond.completedCount, total: bond.participantCount })}</span>
        )}
      </div>
      <h3 className="mt-3 truncate text-title3 text-text">
        <Link href={appLinks.bond(bond._id)} className="outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-brand">
          {bond.name}
        </Link>
      </h3>
      <div className="mt-4 flex items-center gap-3 border-t border-border pt-3">
        <div className="flex -space-x-1.5">
          {bond.participants.slice(0, 5).map((p) => (
            <UserAvatar key={p._id} name={p.name} src={p.profile_image} size="md" className="ring-2 ring-surface" />
          ))}
        </div>
        <span className="text-caption text-text-secondary">{t("list.members", { count: bond.participantCount })}</span>
      </div>
    </article>
  );
}
