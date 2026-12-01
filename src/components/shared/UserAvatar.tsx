import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-6 rounded-sm text-[10px]",
  md: "size-8 rounded-sm text-caption",
  lg: "size-11 rounded-md text-subhead-strong",
  xl: "size-14 rounded-md text-title3",
} as const;

/** Rounded-square initials avatar (MASTER.md §2: never circles). */
export function UserAvatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid shrink-0 place-items-center border border-border bg-surface-muted font-semibold text-text select-none",
        sizes[size],
        className,
      )}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
