import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LoginForm } from "@/components/auth/LoginForm";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "auth.login" });
  return pageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: "/login", locale });
}

export default async function LoginPage({ params }: Props) {
  setRequestLocale((await params).locale as Locale);
  return <LoginForm />;
}
