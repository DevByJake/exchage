"use client";

import { ArrowLeft, ArrowRight, Link2, MapPin, Pause, Pencil, Play, RotateCcw, SearchX, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import { Link, useRouter } from "@/i18n/navigation";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { StatusChip } from "@/components/app/StatusChip";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Modal } from "@/components/ui/modal";
import { ListSkeleton } from "@/components/ui/skeleton";
import { appLinks } from "@/constant/app-navigation";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { useFormat } from "@/hooks/use-format";
import type { ObjectId } from "@/store/api/api-types";
import {
  useDeleteBondRequestMutation,
  useGetMyBondRequestsQuery,
  usePauseBondRequestMutation,
  useRenewBondRequestMutation,
  useResumeBondRequestMutation,
  useUpdateBondRequestMutation,
} from "@/store/features/bond-request/bond-request-api";
import { useCurrentUser } from "@/store/features/user/use-current-user";
import { MatchesPanel } from "./MatchesPanel";
import { requestStatusTone } from "./RequestCard";
import { RequestForm } from "./RequestForm";

/** The API has no single-request endpoint, so read it from my list (max page size). */
const ALL_MINE = { limit: 100 } as const;

export function RequestDetailView({ id }: { id: ObjectId }) {
  const t = useTranslations("requests");
  const f = useFormat();
  const errorMessage = useApiErrorMessage();
  const router = useRouter();
  const { profile } = useCurrentUser();
  const { request, isLoading, error, refetch } = useGetMyBondRequestsQuery(ALL_MINE, {
    selectFromResult: ({ data, isLoading, error }) => ({ request: data?.result.find((r) => r._id === id), isLoading, error }),
  });

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [update, updateState] = useUpdateBondRequestMutation();
  const [pause, pauseState] = usePauseBondRequestMutation();
  const [resume, resumeState] = useResumeBondRequestMutation();
  const [renew, renewState] = useRenewBondRequestMutation();
  const [remove, removeState] = useDeleteBondRequestMutation();

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      toast(success);
    } catch (err) {
      toast(errorMessage(err));
    }
  };

  const back = (
    <Link href="/requests" className="mb-6 inline-flex items-center gap-1.5 text-subhead-strong text-text-secondary underline-offset-4 focus-visible:underline">
      <ArrowLeft className="size-4" strokeWidth={1.75} />
      {t("detail.back")}
    </Link>
  );

  if (isLoading) return <ListSkeleton rows={3} />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!request) return (<>{back}<EmptyState icon={SearchX} title={t("detail.notFound.title")} hint={t("detail.notFound.hint")} /></>);

  const linked = request.status === "linked";
  const open = request.status === "waiting_for_link";
  const busy = pauseState.isLoading || resumeState.isLoading || renewState.isLoading;

  return (
    <>
      {back}

      <section className="relative bolts rounded-card border border-border bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip tone={requestStatusTone[request.status]}>{t(`status.${request.status}`)}</StatusChip>
          {request.isPause && <StatusChip>{t("card.paused")}</StatusChip>}
        </div>

        <h1 className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <span>
            <span className="block font-mono text-micro text-text-tertiary uppercase">{t("card.offers")}</span>
            <span className="block text-title2 text-text">{request.offer}</span>
          </span>
          <ArrowRight aria-hidden="true" className="hidden size-5 text-text-tertiary sm:block" strokeWidth={1.75} />
          <span>
            <span className="block font-mono text-micro text-text-tertiary uppercase">{t("card.wants")}</span>
            <span className="block text-title2 text-text">{request.want}</span>
          </span>
        </h1>

        {request.description && <p className="mt-4 text-body whitespace-pre-line text-text-secondary">{request.description}</p>}

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-caption text-text-secondary">
          <span className="flex items-center gap-1">
            <MapPin className="size-3.5" strokeWidth={1.75} />
            {t("card.radius", { km: request.radius })}
          </span>
          {!linked && (
            <span suppressHydrationWarning>{t("card.expires", { when: f.relative(request.expiresAt) })}</span>
          )}
        </div>

        {linked ? (
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
            <p className="text-subhead text-text-secondary">{t("detail.linkedNote")}</p>
            {request.bondLink && (
              <Button asChild variant="secondary" size="sm">
                <Link href={appLinks.bond(request.bondLink._id)}>
                  <Link2 strokeWidth={1.75} />
                  {request.bondLink.name}
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-5">
            <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
              <Pencil strokeWidth={1.75} />
              {t("detail.edit")}
            </Button>
            {open && !request.isPause && (
              <Button variant="secondary" size="sm" disabled={busy} onClick={() => run(() => pause(id).unwrap(), t("detail.paused"))}>
                <Pause strokeWidth={1.75} />
                {t("detail.pause")}
              </Button>
            )}
            {open && request.isPause && (
              <Button variant="secondary" size="sm" disabled={busy} onClick={() => run(() => resume(id).unwrap(), t("detail.resumed"))}>
                <Play strokeWidth={1.75} />
                {t("detail.resume")}
              </Button>
            )}
            <Button variant="secondary" size="sm" disabled={busy} onClick={() => run(() => renew(id).unwrap(), t("detail.renewed"))}>
              <RotateCcw strokeWidth={1.75} />
              {t("detail.renew")}
            </Button>
            <Button variant="ghost" size="sm" className="text-danger" onClick={() => setConfirmDelete(true)}>
              <Trash2 strokeWidth={1.75} />
              {t("detail.delete")}
            </Button>
          </div>
        )}
      </section>

      <section className="mt-10" aria-labelledby="matches-title">
        <p className="flex items-center gap-2 font-mono text-micro text-text-tertiary uppercase">
          <span aria-hidden="true" className="size-1.5 bg-text" />
          {t("matches.eyebrow")}
        </p>
        <h2 id="matches-title" className="mt-2 mb-5 text-title2 text-text">
          {t("matches.title")}
        </h2>
        {open && !request.isPause ? (
          <MatchesPanel requestId={id} myProfileId={profile?._id} />
        ) : (
          <p className="text-subhead text-text-secondary">{request.isPause ? t("matches.paused") : t("matches.closed")}</p>
        )}
      </section>

      {editing && (
        <Modal open={editing} onOpenChange={setEditing} title={t("detail.editTitle")} className="sm:max-w-2xl">
          <RequestForm
            initial={request}
            submitLabel={t("form.save")}
            submittingLabel={t("form.saving")}
            isSubmitting={updateState.isLoading}
            error={updateState.error}
            onSubmit={async (changes) => {
              try {
                await update({ id, changes }).unwrap();
                toast(t("form.saved"));
                setEditing(false);
              } catch {
                // shown by the form
              }
            }}
          />
        </Modal>
      )}

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t("detail.deleteTitle")}
        description={t("detail.deleteBody")}
        confirmLabel={t("detail.delete")}
        destructive
        loading={removeState.isLoading}
        onConfirm={async () => {
          try {
            await remove(id).unwrap();
            toast(t("detail.deleted"));
            router.replace("/requests");
          } catch (err) {
            toast(errorMessage(err));
            setConfirmDelete(false);
          }
        }}
      />
    </>
  );
}
