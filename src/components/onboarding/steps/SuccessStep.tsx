"use client";

import { Check, LoaderCircle, Sparkles, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";

import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { FieldError, FieldLabel, Input } from "@/components/ui/input";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { CONDITIONS, conditionKey, wantText, type Condition, type OnboardingDraft } from "@/lib/onboarding";
import { cn } from "@/lib/utils";
import { bondRequestApi, useGetBondRequestMatchesQuery } from "@/store/features/bond-request/bond-request-api";
import { PENDING_MATCH_STATUSES, type BondRequest } from "@/store/features/bond-request/bond-request-types";
import { Segmented } from "../Segmented";
import { StepTitle } from "../StepTitle";

export type ListingState =
  | { status: "publishing" }
  | { status: "live"; bondRequest: BondRequest }
  /** The raw error; its message is resolved at render so it follows the language. */
  | { status: "failed"; error: unknown };

const POLL_INTERVAL_MS = 3_000;
/** Stop polling after this; the backend sends a BOND_MATCH notification when matching finishes. */
const MAX_POLL_MS = 60_000;

/** Onboarding step 12 (MASTER.md §5): welcome + live listing and AI-matching status. */
export function SuccessStep({
  name,
  listing,
  draft,
  onRetry,
  onEditAndPublish,
}: {
  name: string;
  listing: ListingState | null;
  draft: OnboardingDraft;
  onRetry: () => void;
  onEditAndPublish: (patch: Partial<OnboardingDraft>) => void;
}) {
  const t = useTranslations("onboarding.success");
  const firstName = name.split(" ")[0] || name;

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-10 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-success text-on-primary">
        <Check className="size-8" strokeWidth={2.5} />
      </span>
      <StepTitle size="intro" className="mt-8">
        {t("title", { name: firstName })}
      </StepTitle>
      <p className="mt-5 text-body text-text-secondary md:text-[17px]">{t("body")}</p>

      <ul aria-live="polite" className="mt-8 w-full space-y-2 text-left">
        <ListingRow
          listing={listing ?? { status: "publishing" }}
          draft={draft}
          onRetry={onRetry}
          onEditAndPublish={onEditAndPublish}
        />
        {listing?.status === "live" && <MatchingRow bondRequestId={listing.bondRequest._id} />}
      </ul>

      <Button asChild className="mt-10">
        <Link href="/">{t("cta")}</Link>
      </Button>
    </div>
  );
}

function StatusRow({
  icon,
  tone = "default",
  children,
}: {
  icon: React.ReactNode;
  tone?: "default" | "success" | "danger";
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3 rounded-md border border-border bg-surface px-4 py-3">
      <span
        className={cn(
          "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full",
          tone === "success" && "bg-success text-on-primary",
          tone === "danger" && "bg-danger text-on-primary",
          tone === "default" && "border border-border-strong text-text-secondary",
        )}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1 text-subhead text-text">{children}</div>
    </li>
  );
}

function ListingRow({
  listing,
  draft,
  onRetry,
  onEditAndPublish,
}: {
  listing: ListingState;
  draft: OnboardingDraft;
  onRetry: () => void;
  onEditAndPublish: (patch: Partial<OnboardingDraft>) => void;
}) {
  const t = useTranslations("onboarding.success.listing");
  const errorMessage = useApiErrorMessage();
  const [editing, setEditing] = useState(false);

  if (listing.status === "publishing") {
    return <StatusRow icon={<LoaderCircle className="size-3.5 animate-spin" strokeWidth={2.5} />}>{t("publishing")}</StatusRow>;
  }
  if (listing.status === "live") {
    return (
      <StatusRow tone="success" icon={<Check className="size-3.5" strokeWidth={2.5} />}>
        <span className="text-subhead-strong">{t("live", { offer: listing.bondRequest.offer })}</span>
      </StatusRow>
    );
  }
  return (
    <StatusRow tone="danger" icon={<X className="size-3.5" strokeWidth={2.5} />}>
      <p className="text-subhead-strong">{t("failed")}</p>
      <p className="mt-0.5 text-text-secondary">{errorMessage(listing.error)}</p>
      {editing ? (
        <ListingEditor
          draft={draft}
          onCancel={() => setEditing(false)}
          onSubmit={(patch) => {
            setEditing(false);
            onEditAndPublish(patch);
          }}
        />
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setEditing(true)}>
            {t("edit")}
          </Button>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            {t("retry")}
          </Button>
        </div>
      )}
    </StatusRow>
  );
}

const MIN_OFFER_LENGTH = 3;

/** Inline fix-up for a rejected listing: offering title, condition and want (MASTER.md §5 step 12). */
function ListingEditor({
  draft,
  onSubmit,
  onCancel,
}: {
  draft: OnboardingDraft;
  onSubmit: (patch: Partial<OnboardingDraft>) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const t = useTranslations("onboarding");
  const ct = useTranslations("common");
  const [title, setTitle] = useState(draft.title);
  const [condition, setCondition] = useState<Condition | null>(draft.condition);
  const [want, setWant] = useState(
    () => wantText(draft, t) || (draft.wantCategory ? ct(`categories.${draft.wantCategory}`) : ""),
  );
  /** Message keys, translated at render. */
  const [errors, setErrors] = useState<{ title?: "offerTooShort"; want?: "wantRequired" }>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = {
      title: title.trim().length < MIN_OFFER_LENGTH ? ("offerTooShort" as const) : undefined,
      want: want.trim() ? undefined : ("wantRequired" as const),
    };
    setErrors(next);
    if (next.title || next.want) return;
    onSubmit({ title: title.trim(), condition, wantText: want.trim(), wantSuggestion: null });
  };

  return (
    <form noValidate onSubmit={submit} aria-label={t("success.editor.title")} className="mt-4 space-y-4 border-t border-border pt-4">
      <div>
        <FieldLabel htmlFor={`${id}-offer`}>{t("success.editor.offerLabel")}</FieldLabel>
        <Input
          id={`${id}-offer`}
          value={title}
          maxLength={60}
          autoFocus
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? `${id}-offer-error` : undefined}
        />
        <FieldError id={`${id}-offer-error`}>{errors.title && t(`success.editor.${errors.title}`)}</FieldError>
      </div>
      <div>
        <p className="mb-2 text-subhead-strong text-text">{t("success.editor.conditionLabel")}</p>
        <Segmented<Condition>
          label={t("success.editor.conditionLabel")}
          options={CONDITIONS}
          labelOf={(c) => t(`details.conditions.${conditionKey[c]}`)}
          value={condition}
          onChange={setCondition}
        />
      </div>
      <div>
        <FieldLabel htmlFor={`${id}-want`}>{t("success.editor.wantLabel")}</FieldLabel>
        <Input
          id={`${id}-want`}
          value={want}
          maxLength={50}
          onChange={(e) => setWant(e.target.value)}
          aria-invalid={!!errors.want}
          aria-describedby={errors.want ? `${id}-want-error` : undefined}
        />
        <FieldError id={`${id}-want-error`}>{errors.want && t(`success.editor.${errors.want}`)}</FieldError>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm">
          {t("success.editor.submit")}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          {t("success.editor.cancel")}
        </Button>
      </div>
    </form>
  );
}

function MatchingRow({ bondRequestId }: { bondRequestId: string }) {
  const t = useTranslations("onboarding.success.matching");
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setTimedOut(true), MAX_POLL_MS);
    return () => window.clearTimeout(t);
  }, []);

  // Read the cached result without subscribing, to decide whether we still need to poll…
  const cached = bondRequestApi.endpoints.getBondRequestMatches.useQueryState({ bondRequestId });
  const stillMatching = !cached.data || PENDING_MATCH_STATUSES.includes(cached.data.status);

  // …then hold one subscription that polls only while matching runs. Polling stops on
  // completion, error, timeout, hidden tab, or unmount.
  const { data, isError } = useGetBondRequestMatchesQuery(
    { bondRequestId },
    { pollingInterval: stillMatching && !timedOut && !cached.isError ? POLL_INTERVAL_MS : 0, skipPollingIfUnfocused: true },
  );
  const pending = !data || PENDING_MATCH_STATUSES.includes(data.status);

  const ai = <Sparkles className="size-3.5" strokeWidth={2} />;

  if (isError) return <StatusRow icon={ai}>{t("failed")}</StatusRow>;
  if (pending) {
    return timedOut ? (
      <StatusRow icon={ai}>{t("slow")}</StatusRow>
    ) : (
      <StatusRow icon={<LoaderCircle className="size-3.5 animate-spin" strokeWidth={2.5} />}>{t("running")}</StatusRow>
    );
  }
  if (data.status === "done") {
    const count = data.total ?? data.data?.length ?? 0;
    return count > 0 ? (
      <StatusRow tone="success" icon={<Check className="size-3.5" strokeWidth={2.5} />}>
        <span className="text-subhead-strong">{t("found", { count })}</span>
      </StatusRow>
    ) : (
      <StatusRow icon={ai}>{t("none")}</StatusRow>
    );
  }
  return <StatusRow icon={ai}>{t("stopped")}</StatusRow>;
}
