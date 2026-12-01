import Image from "next/image";
import { BrainCog, Check, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Section } from "@/components/layout/Section";
import { BlueprintCanvas } from "@/components/shared/blueprint/BlueprintCanvas";
import { TechChip } from "@/components/shared/blueprint/TechChip";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { ThingKey } from "@/constant/mock-items";
import { cn } from "@/lib/utils";

// Both diagrams use a 400×240 grid; modules are 16% wide (= 64 units), so
// HTML and SVG line up at any width.
const VB = { w: 400, h: 240 };
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

type DemoItem = { thing: ThingKey; image: string; wants: ThingKey };
const camera: DemoItem = { thing: "camera", image: "https://assets.lummi.ai/assets/QmP9PGGPtQgAdVkgpg9SM32ko7ntJFFawY6ASS6x3cMH8K?auto=format&w=1500", wants: "bicycle" };
const bicycle: DemoItem = { thing: "bicycle", image: "https://assets.lummi.ai/assets/QmeVUB6UGQippUt7Qf5cp1Gr3LTDJuYPKBQrzqCUPrnPsV?auto=format&w=1500", wants: "guitar" };
const guitar: DemoItem = { thing: "guitar", image: "https://assets.lummi.ai/assets/QmYZ7ENStx5o586mP6CawUXKq7uYFhzGkF5JUUoCTUshXv?auto=format&w=1500", wants: "camera" };

function ItemModule({ item, cx, cy, label = false }: { item: DemoItem; cx: number; cy: number; label?: boolean }) {
  const t = useTranslations("home.problem");
  const tm = useTranslations("marketplace.things");
  const title = tm(item.thing);
  return (
    <div className="absolute w-[16%] -translate-x-1/2 -translate-y-1/2" style={{ left: pct(cx, VB.w), top: pct(cy, VB.h) }}>
      <div className="relative aspect-square overflow-hidden rounded-md border border-border bg-surface-muted">
        <Image src={item.image} alt={title} fill sizes="96px" className="object-cover" />
      </div>
      {label && (
        <div className="absolute top-full left-1/2 mt-2 -translate-x-1/2 text-center font-mono text-micro whitespace-nowrap uppercase">
          <p className="text-text">{title}</p>
          <p className="text-text-tertiary">{t("wants", { item: tm(item.wants) })}</p>
        </div>
      )}
    </div>
  );
}

function Pins({ points, className }: { points: [number, number][]; className: string }) {
  return (
    <>
      {points.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x - 2.5} y={y - 2.5} width="5" height="5" className={className} />
      ))}
    </>
  );
}

function Caption({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <p className={cn("flex items-center gap-2 border-t border-border bg-surface px-5 py-4 text-subhead", ok ? "text-success-text" : "text-text-secondary")}>
      {ok ? <Check className="size-4 shrink-0" strokeWidth={2} /> : <X className="size-4 shrink-0 text-danger" strokeWidth={2} />}
      {children}
    </p>
  );
}

export function ProblemSection() {
  const problem = useTranslations("home.problem");
  return (
    <Section aria-labelledby="problem-title">
      <SectionHeading id="problem-title" eyebrow={problem("eyebrow")} title={problem("title")} body={problem("body")} />

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2">
        {/* Case A: broken 1-to-1 */}
        <Reveal className="overflow-hidden rounded-xl border border-border">
          <BlueprintCanvas className="rounded-none border-0" contentClassName="px-0" guides={false}>
            <p className="absolute top-4 left-8 font-mono text-micro text-text-tertiary uppercase">{problem("failLabel")}</p>
            <div className="relative aspect-[400/240]">
              <svg viewBox={`0 0 ${VB.w} ${VB.h}`} className="absolute inset-0 size-full" aria-hidden="true">
                <g className="stroke-border-strong" strokeWidth="1">
                  <line x1="122" y1="110" x2="166" y2="110" vectorEffect="non-scaling-stroke" />
                  <line x1="234" y1="110" x2="278" y2="110" vectorEffect="non-scaling-stroke" />
                </g>
                <g className="stroke-danger" strokeWidth="1" strokeDasharray="3 3">
                  <line x1="166" y1="110" x2="178" y2="110" vectorEffect="non-scaling-stroke" />
                  <line x1="222" y1="110" x2="234" y2="110" vectorEffect="non-scaling-stroke" />
                </g>
                <Pins points={[[122, 110], [278, 110]]} className="fill-border-strong" />
              </svg>
              <ItemModule item={camera} cx={90} cy={110} label />
              <ItemModule item={bicycle} cx={310} cy={110} label />
              <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: "50%", top: pct(110, VB.h) }}>
                <TechChip tone="danger">
                  <X className="size-3" strokeWidth={2.5} />
                  {problem("noMatch")}
                </TechChip>
              </div>
            </div>
          </BlueprintCanvas>
          <Caption ok={false}>{problem("failNote")}</Caption>
        </Reveal>

        {/* Case B: 3-item loop around AI match */}
        <Reveal delay={0.08} className="overflow-hidden rounded-xl border border-border">
          <BlueprintCanvas className="rounded-none border-0" contentClassName="px-0" guides={false}>
            <p className="absolute top-4 left-8 font-mono text-micro text-text-tertiary uppercase">{problem("successLabel")}</p>
            <div className="relative aspect-[400/240]">
              <svg viewBox={`0 0 ${VB.w} ${VB.h}`} className="absolute inset-0 size-full" aria-hidden="true">
                <defs>
                  <marker id="problem-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M0 0 L8 4 L0 8 z" className="fill-success" />
                  </marker>
                </defs>
                <g className="stroke-success" strokeWidth="1.5" fill="none" strokeLinejoin="round">
                  <path d="M80 118 V70 H164" markerEnd="url(#problem-arrow)" vectorEffect="non-scaling-stroke" />
                  <path d="M232 70 H320 V114" markerEnd="url(#problem-arrow)" vectorEffect="non-scaling-stroke" />
                  <path d="M320 186 V214 H80 V186" markerEnd="url(#problem-arrow)" vectorEffect="non-scaling-stroke" />
                </g>
              </svg>
              <ItemModule item={camera} cx={80} cy={150} />
              <ItemModule item={guitar} cx={200} cy={70} />
              <ItemModule item={bicycle} cx={320} cy={150} />
              <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: "50%", top: pct(150, VB.h) }}>
                <TechChip>
                  <BrainCog className="size-3 text-brand" strokeWidth={2} />
                  {problem("aiMatch")}
                </TechChip>
              </div>
            </div>
          </BlueprintCanvas>
          <Caption ok>{problem("successNote")}</Caption>
        </Reveal>
      </div>
    </Section>
  );
}
