import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SavedView } from "@/components/saved/SavedView";
import type { Locale } from "@/i18n/routing";
import { firstParam, pageParam, type SearchParams } from "@/lib/search-params";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "saved.page" });
  return { title: t("metaTitle") };
}

export default async function SavedPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const query = await searchParams;
  const q = firstParam(query.q)?.trim().slice(0, 100) || undefined;
  return <SavedView page={pageParam(query)} q={q} />;
}
