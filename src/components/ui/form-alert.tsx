import { cn } from "@/lib/utils";

/** Form-level message above the submit button (MASTER.md §5 form behaviour). Renders nothing when empty. */
function FormAlert({ children, tone = "danger", className }: { children?: React.ReactNode; tone?: "danger" | "success"; className?: string }) {
  if (!children) return null;
  return (
    <p
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "rounded-md border px-4 py-3 text-subhead",
        tone === "danger" ? "border-danger/30 bg-danger/5 text-danger" : "border-success/40 bg-success-soft text-success-text",
        className,
      )}
    >
      {children}
    </p>
  );
}

export { FormAlert };
