import { cn } from "@/lib/utils";

const corners = ["top-1 left-1", "top-1 right-1", "bottom-1 left-1", "bottom-1 right-1"];

/** Double-ring pill with corner dots and mono micro text (MASTER.md §2 "Blueprint system"). */
export function TechChip({
  children,
  className,
  tone = "default",
  dots = true,
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "default" | "success" | "danger";
  dots?: boolean;
}) {
  return (
    <span className={cn("inline-flex rounded-[12px] border border-border bg-background p-[3px]", className)}>
      <span
        className={cn(
          "relative inline-flex items-center gap-1.5 rounded-[9px] border border-border bg-surface px-3 py-1.5 font-mono text-micro whitespace-nowrap uppercase",
          tone === "success" ? "text-success-text" : tone === "danger" ? "text-danger" : "text-text",
        )}
      >
        {dots && corners.map((pos) => <span key={pos} aria-hidden="true" className={cn("absolute size-[3px] rounded-full bg-text", pos)} />)}
        {children}
      </span>
    </span>
  );
}
