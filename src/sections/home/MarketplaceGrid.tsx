"use client";

import { PackageSearch } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { ItemCard } from "@/components/shared/ItemCard";
import {
  categories,
  galleryTabs,
  marketplaceItems,
  type GalleryTab,
  type ItemCategory,
  type MockItem,
} from "@/constant/mock-items";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** How many items the landing preview shows. */
const PREVIEW_COUNT = 6;

const sorters: Record<GalleryTab, (a: MockItem, b: MockItem) => number> = {
  featured: (a, b) => Number(!!b.featured) - Number(!!a.featured) || b.popularity - a.popularity,
  popular: (a, b) => b.popularity - a.popularity,
  recent: (a, b) => a.listedDaysAgo - b.listedDaysAgo,
};

/** Gallery (MASTER.md §5 #3): tabs sort, category pills filter, grid animates. */
export function MarketplaceGrid() {
  const t = useTranslations("marketplace");
  const tc = useTranslations("common.categories");
  const id = useId();
  const [tab, setTab] = useState<GalleryTab>("featured");
  const [category, setCategory] = useState<ItemCategory | "all">("all");

  const items = marketplaceItems
    .filter((item) => category === "all" || item.category === category)
    .sort(sorters[tab])
    .slice(0, PREVIEW_COUNT);

  return (
    <div>
      {/* tabs */}
      <LayoutGroup id={`${id}-tabs`}>
        <div role="tablist" aria-label={t("grid.sortLabel")} className="flex gap-6 border-b border-border">
          {galleryTabs.map((value) => {
            const selected = value === tab;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                id={`${id}-tab-${value}`}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                onClick={() => setTab(value)}
                className={cn(
                  "relative -mb-px h-11 cursor-pointer text-subhead-strong transition-colors duration-200 outline-none focus-visible:text-brand",
                  selected ? "text-text" : "text-text-tertiary",
                )}
              >
                {t(`tabs.${value}`)}
                {selected && (
                  <motion.span
                    layoutId="tab-underline"
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand"
                    transition={{ duration: duration.slow, ease: ease.smooth }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* category pills: horizontal scroll on mobile */}
      <LayoutGroup id={`${id}-pills`}>
        <div className="-mx-5 mt-5 overflow-x-auto px-5 scrollbar-none md:mx-0 md:px-0">
          <div role="group" aria-label={t("grid.filterLabel")} className="flex w-max gap-2">
            {categories.map((value) => {
              const selected = value === category;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(value)}
                  className={cn(
                    "relative h-9 cursor-pointer rounded-full px-4 text-subhead-strong transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand",
                    selected ? "text-on-primary" : "bg-surface-muted text-text-secondary",
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="pill-fill"
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={{ duration: duration.slow, ease: ease.smooth }}
                    />
                  )}
                  <span className="relative">{tc(value)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </LayoutGroup>

      {/* grid */}
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`} className="mt-8">
        {items.length > 0 ? (
          <motion.ul layout className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {items.map((item, i) => (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: duration.slow, ease: ease.smooth }}
                >
                  <ItemCard item={item} priority={i < 3} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        ) : (
          <div className="flex flex-col items-center rounded-card border border-dashed border-border-strong px-6 py-20 text-center">
            <PackageSearch className="size-6 text-text-tertiary" strokeWidth={1.5} />
            <p className="mt-4 text-body-strong text-text">{t("grid.empty")}</p>
            <p className="mt-1 text-subhead text-text-secondary">{t("grid.emptyHint")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
