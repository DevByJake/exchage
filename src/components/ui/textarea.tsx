import * as React from "react";

import { cn } from "@/lib/utils";

/** Matches `Input` (MASTER.md §2 Inputs). */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-28 w-full rounded-md border border-border bg-surface px-4 py-3 text-body text-text transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-text-tertiary focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand-soft disabled:opacity-50 aria-invalid:border-danger",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
