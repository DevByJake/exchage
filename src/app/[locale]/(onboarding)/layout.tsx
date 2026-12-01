import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Container } from "@/components/layout/Container";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { site } from "@/constant/site";

/** Focused full-screen layout: slim top bar, no marketing header/footer (MASTER.md §5). */
export default async function OnboardingLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("onboarding.chrome");

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-background">
        <Container className="flex h-16 max-w-[1200px] items-center justify-between gap-3 md:h-20">
          <Logo />
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Button asChild variant="secondary" size="sm" className="hidden sm:inline-flex">
              <a href={`mailto:${site.email}`}>{t("questions")}</a>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link href="/">{t("exit")}</Link>
            </Button>
          </div>
        </Container>
      </header>
      {children}
    </div>
  );
}
