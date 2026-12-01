"use client";

import { ArrowDown, LoaderCircle, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { StatusChip } from "@/components/app/StatusChip";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ListSkeleton } from "@/components/ui/skeleton";
import { appLinks } from "@/constant/app-navigation";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { firstName } from "@/lib/format";
import { bondLinkNameSchema } from "@/lib/validations/bond-request";
import type { ObjectId } from "@/store/api/api-types";
import { useCreateBondLinkMutation } from "@/store/features/bond-link/bond-link-api";
import { bondRequestApi, useGetBondRequestMatchesQuery } from "@/store/features/bond-request/bond-request-api";
import { PENDING_MATCH_STATUSES, type MatchCycle } from "@/store/features/bond-request/bond-request-types";

const POLL_MS = 3_000;
const MAX_POLL_MS = 90_000;

/** Live AI matches for one of my requests (MASTER.md §5c). Polls only while computing. */
export function MatchesPanel({ requestId, myProfileId }: { requestId: ObjectId; myProfileId?: ObjectId }) {
  const t = useTranslations("requests.matches");
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setTimedOut(true), MAX_POLL_MS);
    return () => window.clearTimeout(t);
  }, []);

  const args = { bondRequestId: requestId, limit: 20 };
  const cached = bondRequestApi.endpoints.getBondRequestMatches.useQueryState(args);
  const computing = !cached.data || PENDING_MATCH_STATUSES.includes(cached.data.status);
  const { data, error, isLoading, refetch } = useGetBondRequestMatchesQuery(args, {
    pollingInterval: computing && !timedOut && !cached.isError ? POLL_MS : 0,
    skipPollingIfUnfocused: true,
  });

  if (isLoading) return <ListSkeleton rows={2} />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!data || PENDING_MATCH_STATUSES.includes(data.status)) {
    return (
      <p role="status" className="relative bolts bolts-sm flex items-center gap-2 rounded-card border border-border bg-surface px-5 py-4 text-subhead text-text">
        <LoaderCircle className="size-4 animate-spin" strokeWidth={2} />
        {t("running")}
      </p>
    );
  }
  if (data.status === "paused") return <p className="text-subhead text-text-secondary">{t("paused")}</p>;
  if (data.status !== "done") return <p className="text-subhead text-text-secondary">{t("closed")}</p>;
  if (!data.data?.length) return <EmptyState icon={Sparkles} title={t("none.title")} hint={t("none.hint")} />;

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {data.data.map((cycle) => (
        <li key={cycle.matchRequest.map((r) => r._id).join("-")}>
          <MatchCycleCard cycle={cycle} myProfileId={myProfileId} myRequestId={requestId} />
        </li>
      ))}
    </ul>
  );
}

function MatchCycleCard({ cycle, myProfileId, myRequestId }: { cycle: MatchCycle; myProfileId?: ObjectId; myRequestId: ObjectId }) {
  const t = useTranslations("requests.matches");
  const [open, setOpen] = useState(false);
  const members = cycle.matchRequest;
  const pct = Math.round(cycle.matchScore * 100);
  const others = members.filter((m) => m._id !== myRequestId).map((m) => firstName(m.user.name));

  return (
    <article className="relative bolts rounded-card border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <StatusChip tone="success">{t("score", { pct })}</StatusChip>
        <StatusChip>{t(`types.${cycle.type}`)}</StatusChip>
      </div>

      <ol className="mt-4">
        {members.map((m, i) => {
          const next = members[(i + 1) % members.length];
          const isMe = m._id === myRequestId || m.user._id === myProfileId;
          return (
            <li key={m._id}>
              <div className="flex items-start gap-3">
                <UserAvatar name={m.user.name} src={m.user.profile_image} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-subhead-strong text-text">
                    {isMe ? t("you") : m.user.name}
                    {!isMe && <span className="font-mono text-micro text-text-tertiary uppercase">{m.distanceKm < 1 ? t("nearby") : t("km", { km: Math.round(m.distanceKm) })}</span>}
                  </p>
                  <p className="text-subhead text-text-secondary">
                    {t.rich("gives", {
                      offer: m.offer,
                      to: next._id === myRequestId ? t("toYou") : firstName(next.user.name),
                      b: (chunks) => <span className="font-semibold text-text">{chunks}</span>,
                    })}
                  </p>
                </div>
              </div>
              {i < members.length - 1 && <ArrowDown aria-hidden="true" className="my-1 ml-2 size-4 text-text-tertiary" strokeWidth={1.75} />}
            </li>
          );
        })}
      </ol>

      <Button size="sm" className="mt-5" onClick={() => setOpen(true)}>
        {t("create")}
      </Button>

      {open && <CreateBondLinkModal open={open} onOpenChange={setOpen} requestIds={members.map((m) => m._id)} defaultName={t("nameDefault", { names: others.join(" & ") })} />}
    </article>
  );
}

function CreateBondLinkModal({
  open,
  onOpenChange,
  requestIds,
  defaultName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestIds: ObjectId[];
  defaultName: string;
}) {
  const t = useTranslations("requests.matches");
  const errorMessage = useApiErrorMessage();
  const id = useId();
  const router = useRouter();
  const [name, setName] = useState(defaultName.slice(0, 100));
  const [nameError, setNameError] = useState<string | null>(null);
  const [createBondLink, { isLoading, error }] = useCreateBondLinkMutation();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = bondLinkNameSchema.safeParse(name);
    if (!parsed.success) return setNameError(parsed.error.issues[0].message);
    setNameError(null);
    try {
      const link = await createBondLink({ name: parsed.data, requestedBonds: requestIds }).unwrap();
      toast(t("created"));
      onOpenChange(false);
      router.push(appLinks.bond(link._id));
    } catch {
      // shown below
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={t("createTitle")} description={t("createBody")}>
      <form noValidate onSubmit={submit} className="space-y-4">
        <div>
          <FieldLabel htmlFor={`${id}-name`}>{t("nameLabel")}</FieldLabel>
          <Input
            id={`${id}-name`}
            value={name}
            maxLength={100}
            autoFocus
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!nameError}
            aria-describedby={nameError ? `${id}-name-error` : undefined}
          />
          <FieldError id={`${id}-name-error`}>{nameError}</FieldError>
        </div>
        <FormAlert>{error ? errorMessage(error) : null}</FormAlert>
        <Button type="submit" block disabled={isLoading}>
          {isLoading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
          {t("confirm")}
        </Button>
      </form>
    </Modal>
  );
}
