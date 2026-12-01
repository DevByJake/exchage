import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { StartLink } from "@/components/auth/StartLink";
import { Container } from "@/components/layout/Container";
import { ChainRing } from "@/components/shared/ChainRing";
import { Reveal } from "@/components/shared/Reveal";
import { Button } from "@/components/ui/button";
import { heroRing } from "@/constant/mock-items";
import { resolveChain } from "@/lib/mock-copy";
import { stagger } from "@/lib/motion";

/** Editorial hero (MASTER.md §5 #2): staggered label → heading → paragraph → CTAs, then the chain stage. */
export function HeroSection() {
  const t = useTranslations("home.hero");
  const tm = useTranslations("marketplace");
  const tc = useTranslations("common.chain");
  return (
    <section aria-labelledby="hero-title" className="pt-12 pb-20 md:pt-20 md:pb-28 lg:pt-28">
      <Container>
        <Reveal trigger="mount" delay={stagger}>
          <h1 id="hero-title" className="mt-8 text-hero text-balance text-text">
            <span className="block">{t("titleLine1")}</span>
            <span className="block text-text-secondary">{t("titleLine2")}</span>
          </h1>
        </Reveal>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[1fr_auto] lg:items-end">
          <Reveal trigger="mount" delay={stagger * 2}>
            <p className="max-w-[460px] text-body text-pretty text-text-secondary md:text-[17px]">{t("body")}</p>
          </Reveal>
          <Reveal trigger="mount" delay={stagger * 3} className="flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <StartLink>
                {t("primaryCta")}
                <ArrowRight strokeWidth={1.75} />
              </StartLink>
            </Button>
            <Button asChild variant="secondary">
              <Link href="#how-it-works">{t("secondaryCta")}</Link>
            </Button>
          </Reveal>
        </div>

        {/* stage */}
        <Reveal trigger="mount" delay={stagger * 4} className="mt-14 md:mt-20">
          <ChainRing nodes={resolveChain(tm, heroRing)} completeLabel={tc("complete")} />
          <div className="mt-4 flex flex-col gap-1 px-1 text-caption sm:flex-row sm:items-center sm:justify-between">
            <span className="text-text-secondary">{t("stageCaption")}</span>
            <span className="text-text-tertiary">{t("stageNote")}</span>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
