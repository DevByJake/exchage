import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { RequestsView } from "@/components/requests/RequestsView";
import { enumParam, pageParam, type SearchParams } from "@/lib/search-params";
import { REQUEST_STATUS_FILTERS } from "@/store/features/bond-request/bond-request-types";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "requests" });
  return { title: t("meta.list") };
}

export default async function RequestsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const query = await searchParams;
  return <RequestsView status={enumParam(query.status, REQUEST_STATUS_FILTERS)} page={pageParam(query)} />;
}
