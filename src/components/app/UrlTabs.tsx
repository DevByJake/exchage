
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Filter tabs driven by a URL search param (shareable, back-button friendly).
 * Links reset `page` so a filter change always starts at page 1.
 */
export function UrlTabs<T extends string>({
  basePath,
  param,
  value,
  options,
  extraParams,
  label,
}: {
  basePath: string;
  param: string;
  value: T | undefined;
  options: readonly { value: T | undefined; label: string }[];
  extraParams?: Record<string, string | undefined>;
  label: string;
}) {
  const hrefFor = (v: T | undefined) => {
    const params = new URLSearchParams();
    Object.entries(extraParams ?? {}).forEach(([k, val]) => val && params.set(k, val));
    if (v) params.set(param, v);
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <nav aria-label={label} className="-mx-1 overflow-x-auto scrollbar-none">
      <ul className="flex w-max gap-1.5 px-1">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <li key={o.label}>
              <Link
                href={hrefFor(o.value)}
                aria-current={active ? "page" : undefined}
                scroll={false}
                className={cn(
                  "inline-flex h-9 items-center rounded-full px-4 text-subhead-strong outline-none focus-visible:ring-2 focus-visible:ring-brand",
                  active ? "bg-primary text-on-primary" : "bg-surface-muted text-text-secondary",
                )}
              >
                {o.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
