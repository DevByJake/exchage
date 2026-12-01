import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { SettingsView } from "@/components/settings/SettingsView";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "settings.page" });
  return { title: t("metaTitle") };
}

export default async function SettingsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return <SettingsView />;
}
