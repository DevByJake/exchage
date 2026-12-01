import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ForgotPasswordFlow } from "@/components/auth/ForgotPasswordFlow";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "auth.forgot" });
  return pageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: "/forgot-password", locale, noIndex: true });
}

export default async function ForgotPasswordPage({ params }: Props) {
  setRequestLocale((await params).locale as Locale);
  return <ForgotPasswordFlow />;
}
