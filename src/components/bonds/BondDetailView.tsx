"use client";

import { ArrowDown, ArrowLeft, Check, CircleCheck, LoaderCircle, MessagesSquare, SearchX, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { StarInput } from "@/components/app/StarRating";
import { StatusChip } from "@/components/app/StatusChip";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import { ListSkeleton } from "@/components/ui/skeleton";
import { appLinks } from "@/constant/app-navigation";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { useFormat } from "@/hooks/use-format";
import type { ObjectId, PublicUser } from "@/store/api/api-types";
import { useCancelBondLinkMutation, useGetBondLinkQuery, useMarkBondLinkCompleteMutation } from "@/store/features/bond-link/bond-link-api";
import { useAddRatingMutation } from "@/store/features/rating/rating-api";
import type { RatingValue } from "@/store/features/rating/rating-types";
import { useCurrentUser } from "@/store/features/user/use-current-user";
import { bondLinkStatusTone } from "./BondsView";

export function BondDetailView({ id }: { id: ObjectId }) {
  const t = useTranslations("bonds");
  const f = useFormat();
  const errorMessage = useApiErrorMessage();
  const { profile } = useCurrentUser();
  const { data: bond, error, isLoading, refetch } = useGetBondLinkQuery(id);
  const [markComplete, markState] = useMarkBondLinkCompleteMutation();
  const [cancel, cancelState] = useCancelBondLinkMutation();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [reason, setReason] = useState("");
  const reasonId = useId();

  const back = (
    <Link href="/bonds" className="mb-6 inline-flex items-center gap-1.5 text-subhead-strong text-text-secondary underline-offset-4 focus-visible:underline">
      <ArrowLeft className="size-4" strokeWidth={1.75} />
      {t("detail.back")}
    </Link>
  );

  if (isLoading) return <ListSkeleton rows={3} />;
  if (error) {
    const notFound = typeof error === "object" && error && "status" in error && error.status === 404;
    return (<>{back}{notFound ? <EmptyState icon={SearchX} title={t("detail.notFound.title")} hint={t("detail.notFound.hint")} /> : <ErrorState error={error} onRetry={refetch} />}</>);
  }
  if (!bond) return null;

  const ongoing = bond.status === "Ongoing";
  const pct = bond.participantCount ? Math.round((bond.completedCount / bond.participantCount) * 100) : 0;
  const toRate = bond.canRate
    ? bond.participants.filter((p) => p._id !== profile?._id && !bond.myRatings.some((r) => r.rated === p._id))
    : [];

  return (
    <>
      {back}

      <section className="relative bolts rounded-card border border-border bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StatusChip tone={bondLinkStatusTone[bond.status]}>{t(`status.${bond.status}`)}</StatusChip>
          <span className="font-mono text-micro text-text-tertiary uppercase">
            {bond.status === "Completed" && bond.completedAt
              ? t("detail.completedAt", { when: f.date(bond.completedAt) })
              : bond.status === "Canceled" && bond.canceledAt
                ? t("detail.canceledAt", { when: f.date(bond.canceledAt) })
                : t("list.progress", { done: bond.completedCount, total: bond.participantCount })}
          </span>
        </div>
        <h1 className="mt-3 text-title1 text-text">{bond.name}</h1>
        {bond.status === "Canceled" && bond.cancelReason && <p className="mt-2 text-subhead text-text-secondary">“{bond.cancelReason}”</p>}

        {ongoing && (
          <div
            className="mt-5 h-1.5 overflow-hidden rounded-full bg-surface-muted"
            role="progressbar"
            aria-label={t("detail.completion")}
            aria-valuemin={0}
            aria-valuemax={bond.participantCount}
            aria-valuenow={bond.completedCount}
          >
            <div className="h-full rounded-full bg-success transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-5">
          {bond.conversationId && (
            <Button asChild variant="secondary" size="sm">
              <Link href={appLinks.conversation(bond.conversationId)}>
                <MessagesSquare strokeWidth={1.75} />
                {t("detail.openChat")}
              </Link>
            </Button>
          )}
          {ongoing && !bond.isMarkAsCompletedByYou && (
            <Button
              size="sm"
              disabled={markState.isLoading}
              onClick={async () => {
                try {
                  await markComplete(id).unwrap();
                  toast(t("detail.marked"));
                } catch (err) {
                  toast(errorMessage(err));
                }
              }}
            >
              {markState.isLoading ? <LoaderCircle className="animate-spin" strokeWidth={2} /> : <Check strokeWidth={2} />}
              {t("detail.markComplete")}
            </Button>
          )}
          {ongoing && bond.isMarkAsCompletedByYou && (
            <span className="inline-flex items-center gap-1.5 text-subhead-strong text-success-text">
              <CircleCheck className="size-4" strokeWidth={2} />
              {t("detail.youMarked")}
            </span>
          )}
          {ongoing && (
            <Button variant="ghost" size="sm" className="text-danger" onClick={() => setConfirmCancel(true)}>
              <X strokeWidth={1.75} />
              {t("detail.cancel")}
            </Button>
          )}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="chain-title">
        <h2 id="chain-title" className="mb-4 text-title2 text-text">
          {t("detail.chain")}
        </h2>
        <ol className="relative bolts rounded-card border border-border bg-surface p-5">
          {bond.requestedBonds.map((r, i) => {
            const next = bond.requestedBonds[(i + 1) % bond.requestedBonds.length];
            const done = bond.markAsCompletedBy.includes(r.user._id);
            return (
              <li key={r._id}>
                <div className="flex items-start gap-3">
                  <Link href={appLinks.user(r.user._id)} className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand">
                    <UserAvatar name={r.user.name} src={r.user.profile_image} size="lg" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-subhead-strong text-text">
                      {r.user._id === profile?._id ? t("detail.you") : r.user.name}
                      {done && <StatusChip tone="success">{t("detail.done")}</StatusChip>}
                    </p>
                    <p className="text-subhead text-text-secondary">
                      {t.rich("detail.gives", {
                        offer: r.offer,
                        to: next.user._id === profile?._id ? t("detail.toYou") : next.user.name,
                        b: (chunks) => <span className="font-semibold text-text">{chunks}</span>,
                      })}
                    </p>
                    <p className="text-caption text-text-tertiary">{t("detail.receives", { want: r.want })}</p>
                  </div>
                </div>
                {i < bond.requestedBonds.length - 1 && <ArrowDown aria-hidden="true" className="my-2 ml-3.5 size-4 text-text-tertiary" strokeWidth={1.75} />}
              </li>
            );
          })}
        </ol>
      </section>

      {bond.canRate && toRate.length > 0 && (
        <section className="mt-10" aria-labelledby="rate-title">
          <h2 id="rate-title" className="text-title2 text-text">
            {t("detail.rateTitle")}
          </h2>
          <p className="mt-1 mb-4 text-subhead text-text-secondary">{t("detail.rateBody")}</p>
          <ul className="grid gap-3 md:grid-cols-2">
            {toRate.map((p) => (
              <li key={p._id}>
                <RatePartner bondLinkId={id} partner={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title={t("detail.cancelTitle")}
        description={t("detail.cancelBody")}
        confirmLabel={t("detail.cancel")}
        destructive
        loading={cancelState.isLoading}
        onConfirm={async () => {
          try {
            await cancel({ id, reason: reason.trim() || undefined }).unwrap();
            toast(t("detail.canceled"));
            setConfirmCancel(false);
          } catch (err) {
            toast(errorMessage(err));
          }
        }}
      >
        <label htmlFor={reasonId} className="mb-2 block text-subhead-strong text-text">
          {t("detail.cancelReason")}
        </label>
        <Textarea id={reasonId} value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} className="min-h-20" />
      </ConfirmDialog>
    </>
  );
}

function RatePartner({ bondLinkId, partner }: { bondLinkId: ObjectId; partner: PublicUser }) {
  const t = useTranslations("bonds.detail");
  const errorMessage = useApiErrorMessage();
  const [value, setValue] = useState(0);
  const [addRating, { isLoading }] = useAddRatingMutation();

  return (
    <div className="relative bolts rounded-card border border-border bg-surface p-4">
      <div className="flex items-center gap-3">
        <UserAvatar name={partner.name} src={partner.profile_image} size="md" />
        <span className="text-subhead-strong text-text">{partner.name}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <StarInput value={value} onChange={setValue} label={t("rateLabel", { name: partner.name })} disabled={isLoading} />
        <Button
          size="sm"
          disabled={!value || isLoading}
          onClick={async () => {
            try {
              await addRating({ bondLink: bondLinkId, userId: partner._id, rating: value as RatingValue }).unwrap();
              toast(t("rated"));
            } catch (err) {
              toast(errorMessage(err));
            }
          }}
        >
          {isLoading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
          {t("rate")}
        </Button>
      </div>
    </div>
  );
}
