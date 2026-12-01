import { cn } from "@/lib/utils";

export type ChipTone = "neutral" | "success" | "warning" | "danger" | "ink";

const tones: Record<ChipTone, string> = {
  neutral: "border-border bg-surface text-text-secondary",
  success: "border-success/40 bg-success-soft text-success-text",
  warning: "border-warning/40 bg-warning/10 text-text",
  danger: "border-danger/30 bg-danger/5 text-danger",
  ink: "border-primary bg-primary text-on-primary",
};

/** Small mono status pill. */
export function StatusChip({ tone = "neutral", children, className }: { tone?: ChipTone; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full border px-2.5 font-mono text-micro whitespace-nowrap uppercase", tones[tone], className)}>
      {children}
    </span>
  );
}
