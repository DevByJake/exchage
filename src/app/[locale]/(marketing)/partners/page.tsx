import { setRequestLocale } from "next-intl/server";

import { ContentPage, contentPageMetadata } from "@/components/content/ContentPage";
import type { Locale } from "@/i18n/routing";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  return contentPageMetadata("partners", locale as Locale);
}

export default async function PartnersPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return <ContentPage page="partners" />;
}
