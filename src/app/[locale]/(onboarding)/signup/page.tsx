import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "onboarding.meta" });
  return pageMetadata({ title: t("title"), description: t("description"), path: "/signup", locale });
}

export default async function SignupPage({ params }: Props) {
  setRequestLocale((await params).locale as Locale);
  return <OnboardingFlow />;
}
