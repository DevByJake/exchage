"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

type OtpInputProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  length?: number;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  describedBy?: string;
  /** Called once all digits are entered (e.g. to auto-submit). */
  onComplete?: (value: string) => void;
};

/**
 * One real input (so paste, SMS/email autofill via `one-time-code` and screen
 * readers just work) drawn as separate digit slots.
 */
export function OtpInput({
  id,
  value,
  onChange,
  length = 6,
  invalid,
  disabled,
  autoFocus,
  describedBy,
  onComplete,
}: OtpInputProps) {
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <div className="relative">
      <input
        id={id}
        value={value}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, "").slice(0, length);
          onChange(next);
          if (next.length === length && value.length !== length) onComplete?.(next);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={length}
        autoFocus={autoFocus}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="absolute inset-0 z-10 size-full cursor-text text-base text-transparent caret-transparent opacity-0 outline-none disabled:cursor-not-allowed"
      />
      <div aria-hidden="true" className="grid gap-2" style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}>
        {Array.from({ length }, (_, i) => {
          const char = value[i] ?? "";
          const active = focused && i === activeIndex;
          return (
            <span
              key={i}
              className={cn(
                "grid h-14 place-items-center rounded-md border bg-surface font-mono text-title2 text-text transition-[border-color,box-shadow] duration-200",
                invalid ? "border-danger" : active ? "border-brand ring-3 ring-brand-soft" : char ? "border-border-strong" : "border-border",
                disabled && "opacity-50",
              )}
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
}
