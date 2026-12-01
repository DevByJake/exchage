"use client";

import { cn } from "@/lib/utils";

/** Compact segmented control (condition picker). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  labelOf = (o) => o,
}: {
  options: readonly T[];
  /** Display text for a stored value (e.g. a translated condition). */
  labelOf?: (value: T) => string;
  value: T | null;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {options.map((o) => {
        const selected = o === value;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o)}
            className={cn(
              "min-h-11 cursor-pointer rounded-full border px-3 py-1.5 text-subhead-strong transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-[0.98]",
              selected ? "border-primary bg-primary text-on-primary" : "border-border bg-surface text-text",
            )}
          >
            {labelOf(o)}
          </button>
        );
      })}
    </div>
  );
}
