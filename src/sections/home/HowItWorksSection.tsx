import { Fragment } from "react";

import { Section } from "@/components/layout/Section";
import { BlueprintCanvas } from "@/components/shared/blueprint/BlueprintCanvas";
import { CodeBlock } from "@/components/shared/blueprint/CodeBlock";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { howItWorks } from "@/constant/home-content";

/** Double-trace connector with pins: horizontal on desktop, vertical on mobile. */
function Connector() {
  return (
    <li aria-hidden="true" className="relative flex shrink-0 items-center justify-center py-1 lg:px-1 lg:py-0">
      <span className="h-8 w-1.75 border-x border-border-strong lg:h-1.75 lg:w-10 lg:border-x-0 lg:border-y" />
      <span className="absolute top-0 size-1.5 bg-border-strong lg:top-auto lg:left-0" />
      <span className="absolute bottom-0 size-1.5 bg-border-strong lg:right-0 lg:bottom-auto" />
    </li>
  );
}

/** A wired pipeline of three modules (MASTER.md §2 "Blueprint system"). */
export function HowItWorksSection() {
  return (
    <Section id="how-it-works" aria-labelledby="how-title">
      <SectionHeading id="how-title" eyebrow={howItWorks.eyebrow} title={howItWorks.title} />

      <BlueprintCanvas className="mt-14 md:mt-20" contentClassName="py-8 md:px-10 md:py-12">
        <ol className="flex flex-col lg:flex-row lg:items-stretch">
          {howItWorks.steps.map((step, i) => (
            <Fragment key={step.title}>
              {i > 0 && <Connector />}
              <Reveal as="li" delay={i * 0.1} className="flex-1 rounded-card border border-border bg-surface p-5 md:p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-micro text-text-tertiary uppercase">
                    {String(i + 1).padStart(2, "0")} / {step.title}
                  </span>
                  <span aria-hidden="true" className="flex gap-1">
                    {howItWorks.steps.map((_, k) => (
                      <span key={k} className={k <= i ? "size-1.5 bg-text" : "size-1.5 bg-border"} />
                    ))}
                  </span>
                </div>
                <CodeBlock lines={step.code} className="mt-5" />
                <h3 className="mt-6 text-title1 text-text">{step.title}</h3>
                <p className="mt-2 text-body text-text-secondary">{step.body}</p>
              </Reveal>
            </Fragment>
          ))}
        </ol>
      </BlueprintCanvas>
    </Section>
  );
}
