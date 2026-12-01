"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { cn } from "@/lib/utils";

/** Error state with Retry (MASTER.md §2 Patterns). */
export function ErrorState({ error, onRetry, className }: { error: unknown; onRetry?: () => void; className?: string }) {
  const t = useTranslations("common");
  const errorMessage = useApiErrorMessage();
  return (
    <div role="alert" className={cn("relative bolts flex flex-col items-center rounded-card border border-border bg-surface px-6 py-12 text-center", className)}>
      <TriangleAlert className="size-7 text-danger" strokeWidth={1.5} />
      <p className="mt-4 text-body-strong text-text">{t("states.errorTitle")}</p>
      <p className="mt-1 max-w-sm text-subhead text-text-secondary">{errorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-6" onClick={onRetry}>
          <RotateCcw strokeWidth={1.75} />
          {t("actions.retry")}
        </Button>
      )}
    </div>
  );
}
