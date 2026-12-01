import Image from "next/image";

import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-6 rounded-sm text-[10px]",
  md: "size-8 rounded-sm text-caption",
  lg: "size-11 rounded-md text-subhead-strong",
  xl: "size-14 rounded-md text-title3",
} as const;

const pixels = { sm: 24, md: 32, lg: 44, xl: 56 } as const;

/** Rounded-square avatar (MASTER.md §2: never circles). Shows the photo when `src` is set, else the initial. */
export function UserAvatar({
  name,
  src,
  size = "md",
  className,
}: {
  name: string;
  src?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden border border-border bg-surface-muted font-semibold text-text select-none",
        sizes[size],
        className,
      )}
    >
      {src ? (
        <Image src={src} alt="" fill sizes={`${pixels[size]}px`} unoptimized className="object-cover" />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  );
}
