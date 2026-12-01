"use client";

import { Check, type LucideIcon } from "lucide-react";
import { useRef } from "react";

import { cn } from "@/lib/utils";

export type Option<T extends string> = {
  value: T;
  label: string;
  description?: string;
  icon?: LucideIcon;
};

/**
 * Radio group of option cards (MASTER.md §5 onboarding). Selected card: ink border +
 * ring and surface-muted fill. Arrow keys move selection, like native radios.
 */
export function OptionGroup<T extends string>({
  options,
  value,
  onChange,
  label,
  layout = "grid",
  className,
}: {
  options: readonly Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  label: string;
  layout?: "grid" | "rows";
  className?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(layout === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-3" : "flex flex-col gap-3", className)}
    >
      {options.map((o, i) => {
        const selected = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={i === activeIndex ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "bolts bolts-sm relative flex cursor-pointer rounded-card border bg-surface text-left transition-[border-color,background-color] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]",
              layout === "grid" ? "min-h-28 flex-col justify-between gap-6 p-4 sm:p-5" : "items-center gap-4 px-5 py-4",
              selected ? "border-text bg-surface-muted ring-1 ring-text" : "border-border",
            )}
          >
            {Icon && <Icon className="size-7 shrink-0 text-text" strokeWidth={1.5} />}
            <span className="min-w-0 flex-1">
              <span className="block text-body-strong text-text">{o.label}</span>
              {o.description && <span className="mt-0.5 block text-subhead text-text-secondary">{o.description}</span>}
            </span>
            {layout === "rows" && (
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full border",
                  selected ? "border-primary bg-primary text-on-primary" : "border-border-strong",
                )}
              >
                {selected && <Check className="size-3.5" strokeWidth={2.5} />}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
