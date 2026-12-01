"use client";

import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { AlertDialog } from "radix-ui";

import { cn } from "@/lib/utils";
import { buttonVariants } from "./button";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  /** Extra content (e.g. a reason field) between the text and the buttons. */
  children?: React.ReactNode;
};

/** Confirmation for destructive or irreversible actions (role="alertdialog"). */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive,
  loading,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  const t = useTranslations("common.actions");
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-scrim duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <AlertDialog.Content className="fixed inset-x-4 top-1/2 z-50 mx-auto max-w-md -translate-y-1/2 rounded-xl border border-border bg-surface p-6 duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0">
          <AlertDialog.Title className="text-title2 text-text">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-subhead text-text-secondary">{description}</AlertDialog.Description>
          {children && <div className="mt-5">{children}</div>}
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel className={buttonVariants({ variant: "secondary", size: "sm" })} disabled={loading}>
              {cancelLabel ?? t("cancel")}
            </AlertDialog.Cancel>
            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className={cn(buttonVariants({ variant: "primary", size: "sm" }), destructive && "bg-danger text-on-primary")}
            >
              {loading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
              {confirmLabel}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
