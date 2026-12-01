import Image from "next/image";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import type { MockItem } from "@/constant/mock-items";
import { authLinks } from "@/constant/navigation";
import { itemTitle, itemWants, personArea, personName } from "@/lib/mock-copy";
import { UserAvatar } from "./UserAvatar";

/**
 * Image-cover card (MASTER.md §2 Cards): the photo fills the whole card, with chips
 * on top and a solid info panel inset at the bottom. Hover: lift, darker border, image zoom.
 */
export function ItemCard({ item, priority = false }: { item: MockItem; priority?: boolean }) {
  const t = useTranslations("marketplace");
  const tc = useTranslations("common.categories");
  const title = itemTitle(t, item);
  const owner = personName(t, item.owner);
  return (
    <article className="relative isolate aspect-4/5 overflow-hidden rounded-card border border-border bg-surface-muted">
      <Image
        src={item.image}
        alt={title}
        fill
        priority={priority}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="-z-10 object-cover"
      />

      {/* whole card is the link target */}
      <Link
        href={authLinks.signup}
        aria-label={t("card.view", { title })}
        className="absolute inset-0 z-10 rounded-card outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
      />

      {/* top: chips + action */}
      <div className="flex items-start justify-between gap-2 p-3">
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full bg-surface px-2.5 py-1 font-mono text-micro text-text uppercase">
            {tc(item.category)}
          </span>
          {item.featured && (
            <span className="rounded-full bg-primary px-2.5 py-1 font-mono text-micro text-on-primary uppercase">
              {t("card.featured")}
            </span>
          )}
        </div>
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-text"
        >
          <ArrowUpRight className="size-4" strokeWidth={2} />
        </span>
      </div>

      {/* bottom: inset info panel */}
      <div className="bolts bolts-sm absolute inset-x-3 bottom-3 rounded-md border border-border bg-surface p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 truncate text-title3 text-text">{title}</h3>
          <span className="shrink-0 pt-1 font-mono text-micro whitespace-nowrap text-text-tertiary uppercase">
            {t("card.listed", { days: item.listedDaysAgo })}
          </span>
        </div>

        <p className="mt-2 flex items-baseline gap-2 truncate">
          <span className="font-mono text-micro text-text-tertiary uppercase">{t("card.wants")}</span>
          <span className="truncate text-body-strong text-text">{itemWants(t, item)}</span>
        </p>

        <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
          <UserAvatar name={owner} size="sm" />
          <span className="text-subhead-strong text-text">{owner}</span>
          <span className="ml-auto flex min-w-0 items-center gap-1 text-caption text-text-secondary">
            <MapPin className="size-3 shrink-0" strokeWidth={2} />
            <span className="truncate">{personArea(t, item.owner)}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
