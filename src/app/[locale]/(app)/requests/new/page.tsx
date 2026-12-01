import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { NewRequestView } from "@/components/requests/NewRequestView";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "requests" });
  return { title: t("meta.new") };
}

export default async function NewRequestPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return <NewRequestView />;
}
