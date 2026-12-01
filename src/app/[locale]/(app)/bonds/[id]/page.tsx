import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { BondDetailView } from "@/components/bonds/BondDetailView";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "bonds" });
  return { title: t("meta.detail") };
}

export default async function BondDetailPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale as Locale);
  return <BondDetailView id={id} />;
}
