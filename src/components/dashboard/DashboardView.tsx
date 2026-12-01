"use client";

import Image from "next/image";
import { Bell, Link2, ListChecks, MessagesSquare, Plus, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/app/StateViews";
import { BondLinkCard } from "@/components/bonds/BondsView";
import { RequestCard } from "@/components/requests/RequestCard";
import { Button } from "@/components/ui/button";
import { ListSkeleton, Skeleton } from "@/components/ui/skeleton";
import { appLinks } from "@/constant/app-navigation";
import { useFormat } from "@/hooks/use-format";
import { firstName } from "@/lib/format";
import { useGetMyBondLinksQuery } from "@/store/features/bond-link/bond-link-api";
import { useGetMyBondRequestsQuery } from "@/store/features/bond-request/bond-request-api";
import { useAppBadges } from "@/store/features/realtime/use-app-badges";
import { useGetBannersQuery } from "@/store/features/support/support-api";
import { useCurrentUser } from "@/store/features/user/use-current-user";

function Tile({ icon: Icon, label, value, href }: { icon: LucideIcon; label: string; value: number | undefined; href: string }) {
  const f = useFormat();
  return (
    <Link
      href={href}
      className="relative bolts flex flex-col justify-between gap-6 rounded-card border border-border bg-surface p-5 outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-[0.99]"
    >
      <Icon className="size-5 text-text" strokeWidth={1.75} />
      <span>
        {value === undefined ? <Skeleton className="h-9 w-12" /> : <span className="block text-[34px] leading-none font-bold tracking-[-0.04em] text-text">{f.number(value)}</span>}
        <span className="mt-2 block font-mono text-micro text-text-tertiary uppercase">{label}</span>
      </span>
    </Link>
  );
}

function SectionTitle({ title, href }: { title: string; href: string }) {
  const t = useTranslations("dashboard");
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-title2 text-text">{title}</h2>
      <Link href={href} className="text-subhead-strong text-text underline underline-offset-4">
        {t("viewAll")}
      </Link>
    </div>
  );
}

/** Overview (MASTER.md §5c). Counts use `meta.total` with `limit: 1` so they stay cheap. */
export function DashboardView() {
  const t = useTranslations("dashboard");
  const tr = useTranslations("requests.list");
  const { profile } = useCurrentUser();
  const name = firstName(profile?.name);
  const { unreadMessages, unseenNotifications } = useAppBadges();
  const openCount = useGetMyBondRequestsQuery({ status: "waiting_for_link", limit: 1 });
  const activeCount = useGetMyBondLinksQuery({ status: "Ongoing", limit: 1 });
  const recent = useGetMyBondRequestsQuery({ limit: 3 });
  const active = useGetMyBondLinksQuery({ status: "Ongoing", limit: 4 });
  const { data: banners } = useGetBannersQuery();

  const newRequest = (
    <Button asChild>
      <Link href={appLinks.newRequest}>
        <Plus strokeWidth={1.75} />
        {tr("newRequest")}
      </Link>
    </Button>
  );

  return (
    <>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-title1 text-text">{name ? t("greeting", { name }) : t("greetingAnon")}</h1>
          <p className="mt-1.5 text-subhead text-text-secondary">{t("body")}</p>
        </div>
        {newRequest}
      </header>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile icon={ListChecks} label={t("tiles.requests")} value={openCount.data?.meta.total} href="/requests?status=waiting_for_link" />
        <Tile icon={Link2} label={t("tiles.bonds")} value={activeCount.data?.meta.total} href="/bonds?status=Ongoing" />
        <Tile icon={MessagesSquare} label={t("tiles.messages")} value={unreadMessages} href={appLinks.messages} />
        <Tile icon={Bell} label={t("tiles.notifications")} value={unseenNotifications} href={appLinks.notifications} />
      </div>

      {!!banners?.length && (
        <div className="-mx-1 mt-8 flex snap-x gap-3 overflow-x-auto px-1 scrollbar-none">
          {banners.map((b) => (
            <div key={b._id} className="relative aspect-[21/9] w-[85%] shrink-0 snap-start overflow-hidden rounded-card border border-border bg-surface-muted sm:w-[60%]">
              <Image src={b.image} alt="" fill sizes="(min-width: 640px) 60vw, 85vw" unoptimized className="object-cover" />
            </div>
          ))}
        </div>
      )}

      <section className="mt-10">
        <SectionTitle title={t("recentRequests")} href="/requests" />
        {recent.isLoading ? (
          <ListSkeleton rows={2} />
        ) : !recent.data?.result.length ? (
          <EmptyState icon={ListChecks} title={t("noRequests.title")} hint={t("noRequests.hint")} action={newRequest} />
        ) : (
          <ul className="grid gap-3">
            {recent.data.result.map((r) => (
              <li key={r._id}>
                <RequestCard request={r} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <SectionTitle title={t("activeBonds")} href="/bonds" />
        {active.isLoading ? (
          <ListSkeleton rows={2} />
        ) : !active.data?.result.length ? (
          <EmptyState icon={Link2} title={t("noBonds.title")} hint={t("noBonds.hint")} />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {active.data.result.map((b) => (
              <li key={b._id}>
                <BondLinkCard bond={b} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
