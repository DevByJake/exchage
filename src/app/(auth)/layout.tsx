import Link from "next/link";
import { BrainCog } from "lucide-react";

import { Logo } from "@/components/layout/Logo";
import { BlueprintCanvas } from "@/components/shared/blueprint/BlueprintCanvas";
import { TechChip } from "@/components/shared/blueprint/TechChip";
import { ChainRing } from "@/components/shared/ChainRing";
import { Button } from "@/components/ui/button";
import { authChrome } from "@/constant/auth-content";
import { hero } from "@/constant/home-content";
import { heroRing } from "@/constant/mock-items";

/** Split auth layout (MASTER.md §5 "Auth pages"): form left, dark blueprint panel right. */
export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 md:px-10">
        <header className="flex h-16 items-center justify-between md:h-20">
          <Logo />
          <Button asChild variant="secondary" size="sm">
            <Link href="/">{authChrome.backHome}</Link>
          </Button>
        </header>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>
      </div>

      <aside className="dark hidden p-3 lg:block" aria-label={authChrome.panelTitle}>
        <BlueprintCanvas className="sticky top-3 h-[calc(100dvh-24px)] bg-surface-dark" contentClassName="flex h-full flex-col justify-center gap-10 px-12 py-12 xl:px-16">
          <div>
            <TechChip>
              <BrainCog className="size-3 text-brand" strokeWidth={2} />
              {authChrome.panelChip}
            </TechChip>
            <p className="mt-6 max-w-md text-headline text-balance text-text">{authChrome.panelTitle}</p>
            <p className="mt-4 max-w-sm text-body text-text-secondary">{authChrome.panelBody}</p>
          </div>
          <ChainRing nodes={heroRing} completeLabel={hero.ringComplete} className="max-w-[560px]" />
        </BlueprintCanvas>
      </aside>
    </div>
  );
}
