import Link from "next/link";
import { ArrowRight, BrainCog } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { BlueprintCanvas } from "@/components/shared/blueprint/BlueprintCanvas";
import { TechChip } from "@/components/shared/blueprint/TechChip";
import { Reveal } from "@/components/shared/Reveal";
import { Button } from "@/components/ui/button";
import { finalCta } from "@/constant/home-content";
import { authLinks } from "@/constant/navigation";

/** Dark blueprint panel (MASTER.md §5 #10). `dark` flips tokens so the primary button turns light. */
export function FinalCTA() {
  return (
    <section aria-labelledby="cta-title" className="pt-20 md:pt-28">
      <Container>
        <Reveal className="dark">
          <BlueprintCanvas className="bg-surface-dark" guides={false} contentClassName="px-8 py-16 sm:px-14 md:px-20 md:py-24">
            {/* pin rows */}
            <div aria-hidden="true" className="absolute top-6 right-10 hidden gap-1.5 sm:flex">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} className="h-3 w-2 rounded-xs bg-border-strong" />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <TechChip>
                <BrainCog className="size-3 text-brand" strokeWidth={2} />
                {finalCta.chip}
              </TechChip>
              <span className="font-mono text-micro text-text-tertiary uppercase">{finalCta.label}</span>
            </div>

            <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <h2 id="cta-title" className="max-w-3xl text-display text-balance text-text">
                  {finalCta.title}
                </h2>
                <p className="mt-5 max-w-md text-body text-text-secondary">{finalCta.body}</p>
              </div>
              <Button asChild className="w-full sm:w-auto">
                <Link href={authLinks.signup}>
                  {finalCta.cta}
                  <ArrowRight strokeWidth={1.75} />
                </Link>
              </Button>
            </div>
          </BlueprintCanvas>
        </Reveal>
      </Container>
    </section>
  );
}
