import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { BondsView } from "@/components/bonds/BondsView";
import { enumParam, firstParam, pageParam, type SearchParams } from "@/lib/search-params";
import { BOND_LINK_STATUS_FILTERS } from "@/store/features/bond-link/bond-link-types";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "bonds" });
  return { title: t("meta.list") };
}

export default async function BondsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const query = await searchParams;
  const q = firstParam(query.q)?.trim().slice(0, 100) || undefined;
  return <BondsView status={enumParam(query.status, BOND_LINK_STATUS_FILTERS)} page={pageParam(query)} q={q} />;
}
