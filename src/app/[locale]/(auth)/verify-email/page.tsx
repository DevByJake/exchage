import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { z } from "zod";

import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { VerifyEmailPanel } from "@/components/auth/VerifyEmailPanel";
import { authLinks } from "@/constant/navigation";
import { pageMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ email?: string | string[] }>;
};

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "auth.verify" });
  return pageMetadata({ title: t("metaTitle"), description: t("metaDescription"), path: "/verify-email", locale, noIndex: true });
}

const emailParam = z.email();

export default async function VerifyEmailPage({ params, searchParams }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const { email } = await searchParams;
  const parsed = emailParam.safeParse(Array.isArray(email) ? email[0] : email);
  if (!parsed.success) redirect({ href: authLinks.login, locale });

  return <VerifyEmailPanel email={parsed.data!} />;
}
