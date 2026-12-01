"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useInView } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";

import { ChainRing } from "@/components/shared/ChainRing";
import { Button } from "@/components/ui/button";
import { longChain } from "@/constant/mock-items";
import { resolveChain } from "@/lib/mock-copy";
import { cn } from "@/lib/utils";

const n = longChain.length;

/** Scroll-driven on desktop (sticky ring + steps), stepper on mobile (MASTER.md §5 #5). */
export function ChainStory() {
  const t = useTranslations("home.chains");
  const tm = useTranslations("marketplace");
  const locale = useLocale();
  const [active, setActive] = useState(0);
  const nodes = useMemo(() => resolveChain(tm, longChain), [tm]);
  const steps = useMemo(
    () => [
      ...nodes.map((node, i) =>
        t("step", { giver: node.user.name, item: node.gives.title.toLocaleLowerCase(locale), receiver: nodes[(i + 1) % n].user.name }),
      ),
      t("done"),
    ],
    [nodes, t, locale],
  );

  return (
    <>
      {/* desktop */}
      <div className="hidden lg:grid lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <div className="sticky top-28 h-fit py-8">
          <ChainRing nodes={nodes} step={active} completeLabel={t("complete")} />
        </div>
        <ol className="py-[18vh]">
          {steps.map((text, i) => (
            <StepBlock key={i} index={i} text={text} active={active === i} onEnter={setActive} />
          ))}
        </ol>
      </div>

      {/* mobile */}
      <div className="lg:hidden">
        <ChainRing nodes={nodes} step={active} completeLabel={t("complete")} />
        <div className="relative bolts mt-8 rounded-card border border-border bg-surface p-5">
          <p className="text-subhead-strong text-text-tertiary">
            {active < n ? t("handoffOf", { step: active + 1, total: n }) : t("doneLabel")}
          </p>
          <p
            className={cn(
              "mt-2 min-h-14 text-title2 text-balance",
              active === n ? "flex items-start gap-2 text-success-text" : "text-text",
            )}
            aria-live="polite"
          >
            {active === n && <Check className="mt-1 size-5 shrink-0" strokeWidth={2.25} />}
            {steps[active]}
          </p>
          <div className="mt-5 flex items-center justify-between">
            <div className="flex gap-1.5" aria-hidden="true">
              {steps.map((_, i) => (
                <span
                  key={i}
                  className={cn("h-1.5 rounded-full transition-all duration-200", i === active ? "w-5 bg-primary" : "w-1.5 bg-border")}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="icon"
                aria-label={t("previous")}
                disabled={active === 0}
                onClick={() => setActive((a) => Math.max(0, a - 1))}
              >
                <ArrowLeft strokeWidth={1.75} />
              </Button>
              <Button
                size="icon"
                aria-label={active === n ? t("restart") : t("next")}
                onClick={() => setActive((a) => (a >= n ? 0 : a + 1))}
              >
                <ArrowRight strokeWidth={1.75} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function StepBlock({
  index,
  text,
  active,
  onEnter,
}: {
  index: number;
  text: string;
  active: boolean;
  onEnter: (i: number) => void;
}) {
  const t = useTranslations("home.chains");
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  const isDone = index === n;

  useEffect(() => {
    if (inView) onEnter(index);
  }, [inView, index, onEnter]);

  return (
    <li ref={ref} className="flex min-h-[38vh] items-center">
      <div className={cn("transition-opacity duration-250", active ? "opacity-100" : "opacity-35")}>
        <p className="text-body-strong text-text-tertiary">{isDone ? t("doneLabel") : t("handoffOf", { step: index + 1, total: n })}</p>
        <p className={cn("mt-4 flex items-start gap-3 text-headline text-balance", isDone ? "text-success-text" : "text-text")}>
          {isDone && <Check className="mt-1.5 size-8 shrink-0" strokeWidth={2.25} />}
          {text}
        </p>
      </div>
    </li>
  );
}
