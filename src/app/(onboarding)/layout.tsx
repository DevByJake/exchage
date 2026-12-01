import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { onboardingChrome } from "@/constant/onboarding-content";
import { site } from "@/constant/site";

/** Focused full-screen layout: slim top bar, no marketing header/footer (MASTER.md §5). */
export default function OnboardingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-background">
        <Container className="flex h-16 max-w-[1200px] items-center justify-between md:h-20">
          <Logo />
          <div className="flex items-center gap-2">
            <Button asChild variant="secondary" size="sm" className="hidden sm:inline-flex">
              <a href={`mailto:${site.email}`}>{onboardingChrome.questions}</a>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link href="/">{onboardingChrome.exit}</Link>
            </Button>
          </div>
        </Container>
      </header>
      {children}
    </div>
  );
}
