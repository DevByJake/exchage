"use client";

import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Link, useRouter } from "@/i18n/navigation";
import { PageHeader } from "@/components/app/PageHeader";
import { appLinks } from "@/constant/app-navigation";
import { useCreateBondRequestMutation } from "@/store/features/bond-request/bond-request-api";
import { RequestForm } from "./RequestForm";

export function NewRequestView() {
  const t = useTranslations("requests");
  const router = useRouter();
  const [createBondRequest, { isLoading, error }] = useCreateBondRequestMutation();

  return (
    <>
      <Link href="/requests" className="mb-6 inline-flex items-center gap-1.5 text-subhead-strong text-text-secondary underline-offset-4 focus-visible:underline">
        <ArrowLeft className="size-4" strokeWidth={1.75} />
        {t("detail.back")}
      </Link>
      <PageHeader eyebrow={t("list.eyebrow")} title={t("list.newRequest")} description={t("list.body")} />
      <div className="relative bolts mt-8 rounded-card border border-border bg-surface p-5 sm:p-8">
        <RequestForm
          submitLabel={t("form.create")}
          submittingLabel={t("form.creating")}
          isSubmitting={isLoading}
          error={error}
          onSubmit={async (input) => {
            try {
              const created = await createBondRequest(input).unwrap();
              toast(t("form.created"));
              router.push(appLinks.request(created._id));
            } catch {
              // shown by the form
            }
          }}
        />
      </div>
    </>
  );
}
