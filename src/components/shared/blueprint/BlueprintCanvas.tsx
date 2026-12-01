import { useId } from "react";

import { cn } from "@/lib/utils";

/**
 * Blueprint panel (MASTER.md §2 "Blueprint system"): hatched edge strips,
 * hairline frame lines and optional dashed guides. Children sit inside the frame.
 */
export function BlueprintCanvas({
  children,
  className,
  contentClassName,
  guides = true,
}: {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  guides?: boolean;
}) {
  const id = `bp-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <div className={cn("relative isolate overflow-hidden rounded-xl border border-border bg-background", className)}>
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full">
        <defs>
          <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="7" strokeWidth="1" className="stroke-border-strong" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="16" height="100%" fill={`url(#${id})`} opacity="0.7" />
        <rect x="100%" y="0" width="16" height="100%" fill={`url(#${id})`} opacity="0.7" transform="translate(-16 0)" />
      </svg>
      <span aria-hidden="true" className="absolute inset-y-0 left-4 -z-10 w-px bg-border" />
      <span aria-hidden="true" className="absolute inset-y-0 right-4 -z-10 w-px bg-border" />
      {guides && (
        <>
          <span aria-hidden="true" className="absolute inset-y-0 left-1/4 -z-10 border-l border-dashed border-border-strong" />
          <span aria-hidden="true" className="absolute inset-y-0 left-3/4 -z-10 border-l border-dashed border-border-strong" />
        </>
      )}
      <div className={cn("relative px-8", contentClassName)}>{children}</div>
    </div>
  );
}
