import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import type { PaginationMeta } from "@/store/api/api-types";
import { cn } from "@/lib/utils";

/** Previous / Next with "Page x of y", via `?page=` (keeps other params). */
export function Pagination({
  meta,
  basePath,
  params,
}: {
  meta: PaginationMeta;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  const t = useTranslations("common.pagination");
  if (meta.totalPages <= 1) return null;

  const hrefFor = (page: number) => {
    const qs = new URLSearchParams();
    Object.entries(params ?? {}).forEach(([k, v]) => v && qs.set(k, v));
    if (page > 1) qs.set("page", String(page));
    const s = qs.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  const prev = meta.page > 1;
  const next = meta.page < meta.totalPages;
  const link = cn(buttonVariants({ variant: "secondary", size: "sm" }));

  return (
    <nav aria-label={t("label")} className="mt-6 flex items-center justify-between gap-4">
      {prev ? (
        <Link href={hrefFor(meta.page - 1)} className={link} rel="prev">
          <ChevronLeft strokeWidth={1.75} />
          {t("previous")}
        </Link>
      ) : (
        <span />
      )}
      <span className="font-mono text-micro text-text-tertiary uppercase">
        {t("pageOf", { page: meta.page, total: meta.totalPages })}
      </span>
      {next ? (
        <Link href={hrefFor(meta.page + 1)} className={link} rel="next">
          {t("next")}
          <ChevronRight strokeWidth={1.75} />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
