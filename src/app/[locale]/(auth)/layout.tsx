import { ArrowLeft, BrainCog } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { Logo } from "@/components/layout/Logo";
import { BlueprintCanvas } from "@/components/shared/blueprint/BlueprintCanvas";
import { TechChip } from "@/components/shared/blueprint/TechChip";
import { ChainRing } from "@/components/shared/ChainRing";
import { Button } from "@/components/ui/button";
import { heroRing } from "@/constant/mock-items";
import { resolveChain } from "@/lib/mock-copy";

/** Split auth layout (MASTER.md §5 "Auth pages"): form left, dark blueprint panel right. */
export default async function AuthLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("auth.chrome");
  const tc = await getTranslations("common");
  const mt = await getTranslations("marketplace");

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 md:px-10">
        <header className="flex h-16 items-center justify-between gap-3 md:h-20">
          <Logo />
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            {/* Icon-only below sm so logo + language + back fit at 375px in every language. */}
            <Button asChild variant="secondary" size="icon" className="sm:hidden">
              <Link href="/" aria-label={t("backHome")}>
                <ArrowLeft strokeWidth={1.75} />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="sm" className="hidden sm:inline-flex">
              <Link href="/">{t("backHome")}</Link>
            </Button>
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>
      </div>

      <aside className="dark hidden p-3 lg:block" aria-label={t("panelTitle")}>
        <BlueprintCanvas
          className="sticky top-3 h-[calc(100dvh-24px)] bg-surface-dark"
          contentClassName="flex h-full flex-col justify-center gap-10 px-12 py-12 xl:px-16"
        >
          <div>
            <TechChip>
              <BrainCog className="size-3 text-brand" strokeWidth={2} />
              {t("panelChip")}
            </TechChip>
            <p className="mt-6 max-w-md text-headline text-balance text-text">{t("panelTitle")}</p>
            <p className="mt-4 max-w-sm text-body text-text-secondary">{t("panelBody")}</p>
          </div>
          <ChainRing nodes={resolveChain(mt, heroRing)} completeLabel={tc("chain.complete")} className="max-w-[560px]" />
        </BlueprintCanvas>
      </aside>
    </div>
  );
}
