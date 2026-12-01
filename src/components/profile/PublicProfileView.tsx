"use client";

import Image from "next/image";
import { Flag, LoaderCircle, MapPin, MessageSquare, UserX } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { toast } from "sonner";

import { Link } from "@/i18n/navigation";
import { EmptyState, ErrorState } from "@/components/app/StateViews";
import { StarDisplay } from "@/components/app/StarRating";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { FieldLabel } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { NativeSelect } from "@/components/ui/native-select";
import { ListSkeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { appLinks } from "@/constant/app-navigation";
import { useApiErrorMessage } from "@/hooks/use-api-error-message";
import { useFormat } from "@/hooks/use-format";
import { getApiErrorStatus } from "@/lib/api-error";
import type { ObjectId } from "@/store/api/api-types";
import { useCreateReportMutation } from "@/store/features/support/support-api";
import { INCIDENT_TYPES, type IncidentType } from "@/store/features/support/support-types";
import { useCurrentUser } from "@/store/features/user/use-current-user";
import { useGetPublicProfileQuery } from "@/store/features/user/user-api";
import { RatingsSection } from "./RatingsSection";

/** API incident values → message keys under `profile.report.incidents`. */
const INCIDENT_KEYS: Record<IncidentType, "unprofessional" | "noCollaboration" | "spam" | "other"> = {
  "Unprofessional Behavior": "unprofessional",
  "Failure to collaborate": "noCollaboration",
  Spam: "spam",
  Other: "other",
};

export function PublicProfileView({ id }: { id: ObjectId }) {
  const t = useTranslations("profile.public");
  const f = useFormat();
  const { profile: me } = useCurrentUser();
  const { data: user, error, isLoading, refetch } = useGetPublicProfileQuery(id);
  const [reporting, setReporting] = useState(false);
  const isMe = me?._id === id;

  if (isLoading) return <ListSkeleton rows={3} />;
  if (error) {
    return getApiErrorStatus(error) === 404 ? (
      <EmptyState icon={UserX} title={t("notFoundTitle")} hint={t("notFoundHint")} />
    ) : (
      <ErrorState error={error} onRetry={refetch} />
    );
  }
  if (!user) return null;

  return (
    <>
      <section className="relative bolts overflow-hidden rounded-card border border-border bg-surface">
        <div className="relative aspect-[4/1] min-h-28 bg-surface-muted">
          {user.cover_image && <Image src={user.cover_image} alt="" fill sizes="(min-width: 1024px) 960px, 100vw" unoptimized className="object-cover" />}
        </div>
        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-3">
            <UserAvatar name={user.name} src={user.profile_image} size="xl" className="size-20 rounded-lg border-4 border-surface" />
            {!isMe && (
              <div className="flex gap-2">
                <Button asChild size="sm">
                  <Link href={appLinks.directMessage(user._id)}>
                    <MessageSquare strokeWidth={1.75} />
                    {t("message")}
                  </Link>
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setReporting(true)}>
                  <Flag strokeWidth={1.75} />
                  {t("report")}
                </Button>
              </div>
            )}
          </div>
          <h1 className="mt-4 text-title1 text-text">{user.name}</h1>
          {isMe && <p className="mt-1 text-subhead text-text-secondary">{t("isYou")}</p>}
          {user.bio && <p className="mt-2 max-w-2xl text-body whitespace-pre-line text-text-secondary">{user.bio}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption text-text-secondary">
            <span className="flex items-center gap-1.5">
              <StarDisplay value={user.rating?.average ?? 0} />
              {user.rating?.count ? t("ratingSummary", { average: f.rating(user.rating.average), count: f.number(user.rating.count) }) : t("noRatings")}
            </span>
            <span>{t("completed", { count: user.completedBonds })}</span>
            {user.address && (
              <span className="flex items-center gap-1">
                <MapPin className="size-3.5" strokeWidth={1.75} />
                {user.address}
              </span>
            )}
            <span>{t("memberSince", { date: f.date(user.memberSince) })}</span>
          </div>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="user-ratings">
        <h2 id="user-ratings" className="mb-4 text-title2 text-text">
          {t("ratingsTitle")}
        </h2>
        <RatingsSection userId={id} />
      </section>

      {reporting && <ReportModal open={reporting} onOpenChange={setReporting} userId={id} />}
    </>
  );
}

function ReportModal({ open, onOpenChange, userId }: { open: boolean; onOpenChange: (o: boolean) => void; userId: ObjectId }) {
  const id = useId();
  const t = useTranslations("profile.report");
  const errorMessage = useApiErrorMessage();
  const [incidentType, setIncidentType] = useState<IncidentType>("Spam");
  const [note, setNote] = useState("");
  const [report, { isLoading, error }] = useCreateReportMutation();

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={t("title")} description={t("body")}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await report({ reportTo: userId, incidentType, additionalNote: note.trim() || undefined }).unwrap();
            toast(t("done"));
            onOpenChange(false);
          } catch {
            // shown below
          }
        }}
      >
        <div>
          <FieldLabel htmlFor={`${id}-type`}>{t("incident")}</FieldLabel>
          <NativeSelect id={`${id}-type`} value={incidentType} onChange={(e) => setIncidentType(e.target.value as IncidentType)}>
            {INCIDENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`incidents.${INCIDENT_KEYS[type]}`)}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div>
          <FieldLabel htmlFor={`${id}-note`}>{t("note")}</FieldLabel>
          <Textarea id={`${id}-note`} value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} />
        </div>
        <FormAlert>{error ? errorMessage(error) : null}</FormAlert>
        <Button type="submit" block disabled={isLoading}>
          {isLoading && <LoaderCircle className="animate-spin" strokeWidth={2} />}
          {t("submit")}
        </Button>
      </form>
    </Modal>
  );
}
