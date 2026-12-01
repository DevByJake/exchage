import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/** Static loading placeholder (no pulse: MASTER.md allows no decorative loops). */
function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block rounded-md bg-surface-muted", className)} />;
}

/** N stacked card-shaped placeholders with an accessible "Loading" label. */
function ListSkeleton({ rows = 3, className }: { rows?: number; className?: string }) {
  const t = useTranslations("common.states");
  return (
    <div role="status" aria-label={t("loading")} className={cn("space-y-3", className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="rounded-card border border-border bg-surface p-5">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="mt-3 h-3 w-2/3" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export { ListSkeleton, Skeleton };
