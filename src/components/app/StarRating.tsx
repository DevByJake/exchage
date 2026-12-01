"use client";

import { Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { cn } from "@/lib/utils";

/** Read-only stars (rounded to the nearest whole star). */
export function StarDisplay({ value, size = "sm", label }: { value: number; size?: "sm" | "md"; label?: string }) {
  const t = useTranslations("common.rating");
  const rounded = Math.round(value);
  return (
    <span role="img" aria-label={label ?? t("outOf5", { value: value.toFixed(1) })} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={cn(size === "sm" ? "size-3.5" : "size-5", n <= rounded ? "fill-text text-text" : "text-border-strong")}
          strokeWidth={1.75}
        />
      ))}
    </span>
  );
}

/** 1–5 star input as a radio group (arrow keys supported). */
export function StarInput({
  value,
  onChange,
  label,
  disabled,
}: {
  value: number;
  onChange: (value: 1 | 2 | 3 | 4 | 5) => void;
  label: string;
  disabled?: boolean;
}) {
  const t = useTranslations("common.rating");
  const [hover, setHover] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = hover || value;

  return (
    <div role="radiogroup" aria-label={label} className="inline-flex gap-1" onMouseLeave={() => setHover(0)}>
      {([1, 2, 3, 4, 5] as const).map((n, i) => (
        <button
          key={n}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={t("stars", { count: n })}
          tabIndex={value === n || (!value && n === 1) ? 0 : -1}
          disabled={disabled}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          onKeyDown={(e) => {
            const delta = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
            if (!delta) return;
            e.preventDefault();
            const next = Math.min(5, Math.max(1, (value || 0) + delta)) as 1 | 2 | 3 | 4 | 5;
            onChange(next);
            refs.current[next - 1]?.focus();
          }}
          className="grid size-10 cursor-pointer place-items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Star className={cn("size-6", n <= shown ? "fill-text text-text" : "text-border-strong")} strokeWidth={1.75} />
        </button>
      ))}
    </div>
  );
}
