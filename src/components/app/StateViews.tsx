import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Empty state: icon + title + hint + optional action (MASTER.md §2 Patterns). */
export function EmptyState({
  icon: Icon,
  title,
  hint,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  hint?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center rounded-card border border-dashed border-border-strong px-6 py-14 text-center", className)}>
      <Icon className="size-7 text-text-tertiary" strokeWidth={1.5} />
      <p className="mt-4 text-body-strong text-text">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-subhead text-text-secondary">{hint}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export { ErrorState } from "./ErrorState";
