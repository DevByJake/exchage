import * as React from "react";

import { cn } from "@/lib/utils";

/** MASTER.md §2 Inputs: surface, 1px border; focus = brand border + brand-soft ring. */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-12 w-full min-w-0 rounded-md border border-border bg-surface px-4 text-body text-text transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-text-tertiary focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand-soft disabled:opacity-50 aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/15",
        className,
      )}
      {...props}
    />
  );
}

function FieldLabel({ className, ...props }: React.ComponentProps<"label">) {
  return <label className={cn("mb-2 block text-subhead-strong text-text", className)} {...props} />;
}

function FieldError({ id, children }: { id?: string; children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-caption text-danger">
      {children}
    </p>
  );
}

export { FieldError, FieldLabel, Input };
