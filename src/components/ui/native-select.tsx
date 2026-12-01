import { ChevronDown } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

/** Native <select> styled like `Input`: best keyboard/mobile support, zero JS. */
function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        data-slot="select"
        className={cn(
          "h-12 w-full cursor-pointer appearance-none rounded-md border border-border bg-surface pr-10 pl-4 text-body text-text outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand-soft disabled:opacity-50 aria-invalid:border-danger",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-text-secondary" strokeWidth={1.75} />
    </div>
  );
}

export { NativeSelect };
