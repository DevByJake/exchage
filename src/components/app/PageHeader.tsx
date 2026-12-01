import { cn } from "@/lib/utils";

/** Top of every app page (MASTER.md §5c): mono eyebrow, title1 heading, one line, actions right. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="min-w-0">
        {eyebrow && (
          <p className="flex items-center gap-2 font-mono text-micro text-text-tertiary uppercase">
            <span aria-hidden="true" className="size-1.5 bg-text" />
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 text-title1 text-balance text-text">{title}</h1>
        {description && <p className="mt-1.5 text-subhead text-text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
