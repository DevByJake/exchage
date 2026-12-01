"use client";

import Image from "next/image";
import { BrainCog, Check } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState, useSyncExternalStore } from "react";

import { site } from "@/constant/site";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { TechChip } from "./blueprint/TechChip";
import { UserAvatar } from "./UserAvatar";

export type ChainNode = {
  user: { id: string; name: string };
  gives: { title: string; image: string };
};

type ChainRingProps = {
  /** Each node gives its item to the next node; the last gives to the first. */
  nodes: readonly ChainNode[];
  completeLabel: string;
  /**
   * Controlled step: k (0..n-1) = hand-off k in progress, n = complete.
   * Omit to autoplay in a loop.
   */
  step?: number;
  /** Autoplay only. false = static completed state. */
  animated?: boolean;
  className?: string;
};

// ---------------------------------------------------------------------------
// Wide layout geometry: a 1000×540 grid. HTML is positioned in % of it, so it
// lines up exactly with the SVG traces drawn in the same viewBox.
// ---------------------------------------------------------------------------
const W = 1000;
const H = 540;
const CARD = { x: 360, y: 195, w: 280, h: 150 };
const CARD_C = { x: CARD.x + CARD.w / 2, y: CARD.y + CARD.h / 2 };
const MATCH = { cx: 500, cy: 90 };
const STATUS = { cx: 500, cy: 440 };
const LOG = { x: 640, y: 380, w: 335, h: 148 };
const MOD_W = 220;
const LEFT_X = 45;
const RIGHT_X = W - 45 - MOD_W;
const BUS_L = 315;
const BUS_R = W - 315;

const TRAVEL_S = 1.5;
const STEP_MS = 2100;
const HOLD_MS = 2800;
const noopSubscribe = () => () => { };

type Pt = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };

/** Modules alternate left/right; each is wired to the card by an orthogonal trace. */
function wideLayout(n: number) {
  const L = Math.ceil(n / 2);
  const R = Math.floor(n / 2);
  const modules: Box[] = [];
  const traces: Pt[][] = [];

  for (let i = 0; i < n; i++) {
    const left = i % 2 === 0;
    const j = Math.floor(i / 2);
    const count = left ? L : R;
    const top = 40;
    const bottom = left ? 500 : 360; // right column stays clear of the log
    const slot = (bottom - top) / count;
    const h = Math.min(128, slot - 18);
    const cy = top + slot * (j + 0.5);
    const x = left ? LEFT_X : RIGHT_X;
    modules.push({ x, y: cy - h / 2, w: MOD_W, h });

    const ty = CARD.y + 20 + ((j + 1) * (CARD.h - 40)) / (count + 1);
    const edge = left ? x + MOD_W : x;
    const bus = left ? BUS_L : BUS_R;
    const cardEdge = left ? CARD.x : CARD.x + CARD.w;
    traces.push([
      { x: edge, y: cy },
      { x: bus, y: cy },
      { x: bus, y: ty },
      { x: cardEdge, y: ty },
    ]);
  }
  return { modules, traces, rightCount: R };
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const boxStyle = (b: Box) => ({ left: pct(b.x, W), top: pct(b.y, H), width: pct(b.w, W), height: pct(b.h, H) });
// Unicode-aware so Bangla names stay readable in the code-style log.
const toVar = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "") || "member";

/** Point at fraction t (0–1) along a polyline. */
function along(points: Pt[], t: number): Pt {
  const segs = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = Math.min(Math.max(t, 0), 1) * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const k = segs[i] === 0 ? 0 : d / segs[i];
      return { x: points[i].x + (points[i + 1].x - points[i].x) * k, y: points[i].y + (points[i + 1].y - points[i].y) * k };
    }
    d -= segs[i];
  }
  return points[points.length - 1];
}

/**
 * Exchange chain visual in a circuit-diagram style (MASTER.md §2 "Chain visual").
 * Wide (container ≥672px): modules wired to a central chain card, item travels
 * giver → card → receiver, plus a live chain log. Narrow: stacked version.
 */
export function ChainRing({ nodes, completeLabel, step: controlledStep, animated = true, className }: ChainRingProps) {
  const t = useTranslations("home.ring");
  const n = nodes.length;
  const uid = useId().replace(/:/g, "");

  // Apply reduced motion only after hydration (the server can't know it).
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const prefersReduced = useReducedMotion();
  const reduce = hydrated && !!prefersReduced;
  const controlled = controlledStep !== undefined;
  const autoplay = !controlled && animated && !reduce;

  const [autoStep, setAutoStep] = useState(0);
  const step = controlled ? controlledStep : autoplay ? autoStep : n;

  useEffect(() => {
    if (!autoplay) return;
    const t = setTimeout(() => setAutoStep((s) => (s >= n ? 0 : s + 1)), autoStep >= n ? HOLD_MS : STEP_MS);
    return () => clearTimeout(t);
  }, [autoStep, autoplay, n]);

  const complete = step >= n;
  const giver = complete ? -1 : step;
  const receiver = complete ? -1 : (step + 1) % n;
  const received = (i: number) => complete || (i > 0 && step > i - 1);
  const status = complete ? completeLabel : t("handoffOf", { step: step + 1, total: n });

  const state = { complete, giver, receiver, received, status, step };

  return (
    <div className={cn("@container w-full", className)}>
      {/* screen-reader description; the drawing itself is decorative */}
      <div className="sr-only">
        <ol>
          {nodes.map((node, i) => (
            <li key={node.user.id}>
              {t("sentence", { giver: node.user.name, item: node.gives.title, receiver: nodes[(i + 1) % n].user.name })}
            </li>
          ))}
        </ol>
        <p aria-live="polite">{status}</p>
      </div>

      <div aria-hidden="true" className="hidden @2xl:block">
        <WideDiagram nodes={nodes} uid={uid} reduce={reduce} {...state} />
      </div>
      <div aria-hidden="true" className="@2xl:hidden">
        <CompactDiagram nodes={nodes} uid={uid} {...state} />
      </div>
    </div>
  );
}

type DiagramState = {
  nodes: readonly ChainNode[];
  uid: string;
  complete: boolean;
  giver: number;
  receiver: number;
  received: (i: number) => boolean;
  status: string;
  step: number;
};

// ---------------------------------------------------------------------------
// Wide diagram
// ---------------------------------------------------------------------------
function WideDiagram({ nodes, uid, reduce, complete, giver, receiver, received, status, step }: DiagramState & { reduce: boolean }) {
  const t = useTranslations("home.ring");
  const n = nodes.length;
  const { modules, traces, rightCount } = wideLayout(n);
  const traceClass = (i: number) =>
    complete ? "stroke-success" : i === giver || i === receiver ? "stroke-text" : "stroke-border-strong";

  return (
    <div className="relative aspect-[1000/540] w-full overflow-hidden rounded-xl border border-border bg-background">
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full">
        <defs>
          <pattern id={`${uid}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="7" strokeWidth="1" className="stroke-border-strong" vectorEffect="non-scaling-stroke" />
          </pattern>
        </defs>

        {/* frame, guides, hatching */}
        <rect x="0" y="0" width="24" height={H} fill={`url(#${uid}-hatch)`} opacity="0.7" />
        <rect x={W - 24} y="0" width="24" height={H} fill={`url(#${uid}-hatch)`} opacity="0.7" />
        <g className="stroke-border" strokeWidth="1" vectorEffect="non-scaling-stroke">
          <line x1="24" y1="0" x2="24" y2={H} vectorEffect="non-scaling-stroke" />
          <line x1={W - 24} y1="0" x2={W - 24} y2={H} vectorEffect="non-scaling-stroke" />
        </g>
        <g className="stroke-border-strong" strokeWidth="1" strokeDasharray="4 5">
          <line x1="290" y1="0" x2="290" y2={H} vectorEffect="non-scaling-stroke" />
          <line x1={W - 290} y1="0" x2={W - 290} y2={H} vectorEffect="non-scaling-stroke" />
        </g>
        {rightCount === 1 && (
          <rect x={RIGHT_X} y="292" width={MOD_W} height="58" rx="10" fill={`url(#${uid}-hatch)`} className="stroke-border" vectorEffect="non-scaling-stroke" />
        )}

        {/* pin rows + connectors flanking MATCH */}
        <g className="fill-border-strong">
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <rect x={372 + i * 14} y="26" width="8" height="12" rx="2" />
              <rect x={W - 380 - i * 14} y="26" width="8" height="12" rx="2" />
            </g>
          ))}
        </g>
        <g className="stroke-border-strong" strokeWidth="1" fill="none">
          <line x1="370" y1={MATCH.cy} x2="410" y2={MATCH.cy} vectorEffect="non-scaling-stroke" />
          <rect x="418" y={MATCH.cy - 5} width="10" height="10" transform={`rotate(45 423 ${MATCH.cy})`} vectorEffect="non-scaling-stroke" />
          <line x1={W - 370} y1={MATCH.cy} x2={W - 410} y2={MATCH.cy} vectorEffect="non-scaling-stroke" />
          <rect x={W - 428} y={MATCH.cy - 5} width="10" height="10" transform={`rotate(45 ${W - 423} ${MATCH.cy})`} vectorEffect="non-scaling-stroke" />
        </g>

        {/* MATCH → card and card → status: double traces */}
        <g className={complete ? "stroke-success" : "stroke-border-strong"} strokeWidth="1">
          {[-6, 6].map((dx) => (
            <g key={dx}>
              <line x1={MATCH.cx + dx} y1={MATCH.cy + 18} x2={MATCH.cx + dx} y2={CARD.y - 6} vectorEffect="non-scaling-stroke" />
              <line x1={STATUS.cx + dx} y1={CARD.y + CARD.h + 6} x2={STATUS.cx + dx} y2={STATUS.cy - 18} vectorEffect="non-scaling-stroke" />
            </g>
          ))}
        </g>

        {/* member traces */}
        {traces.map((pts, i) => (
          <g key={i}>
            <polyline
              points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              strokeWidth={i === giver || i === receiver ? 2 : 1}
              strokeLinejoin="round"
              className={cn("transition-[stroke] duration-300", traceClass(i))}
              vectorEffect="non-scaling-stroke"
            />
            <rect x={pts[0].x - 3} y={pts[0].y - 3} width="6" height="6" className={cn("transition-[fill] duration-300", traceClass(i).replace("stroke-", "fill-"))} />
            <rect x={pts[3].x - 3} y={pts[3].y - 3} width="6" height="6" className={cn("transition-[fill] duration-300", traceClass(i).replace("stroke-", "fill-"))} />
          </g>
        ))}
      </svg>

      {/* micro label */}
      <p className="absolute font-mono text-micro text-text-tertiary uppercase" style={{ left: pct(LEFT_X, W), top: pct(14, H) }}>
        {t("tagline")}
      </p>

      {/* AI match chip */}
      <Chip style={{ left: pct(MATCH.cx, W), top: pct(MATCH.cy, H) }}>
        <AiMatchLabel />
      </Chip>

      {/* chain card */}
      <div className="absolute" style={boxStyle({ x: CARD.x - 8, y: CARD.y - 8, w: CARD.w + 16, h: CARD.h + 16 })}>
        <div className="size-full rounded-[18px] border border-border bg-background p-[7px]">
          <ChainCard nodes={nodes} complete={complete} step={step} />
        </div>
      </div>

      {/* status chip */}
      <Chip style={{ left: pct(STATUS.cx, W), top: pct(STATUS.cy, H) }}>
        <StatusText complete={complete} status={status} />
      </Chip>

      {/* member modules */}
      {nodes.map((node, i) => (
        <div key={node.user.id} className="absolute" style={boxStyle(modules[i])}>
          <Module node={node} from={nodes[(i - 1 + n) % n]} active={i === giver || i === receiver} received={received(i)} />
        </div>
      ))}

      {/* chain log */}
      <div className="absolute" style={{ left: pct(LOG.x, W), top: pct(LOG.y, H), width: pct(LOG.w, W) }}>
        <ChainLog nodes={nodes} complete={complete} step={step} />
      </div>

      {/* travelling item */}
      {!reduce && !complete && giver >= 0 && (
        <TravellingItem
          key={step}
          image={nodes[giver].gives.image}
          path={[...traces[giver], CARD_C, ...[...traces[receiver]].reverse()]}
        />
      )}
    </div>
  );
}

/** "AI match" label: the visual's one brand-blue highlight (MASTER.md §1 AI matching). */
function AiMatchLabel() {
  const t = useTranslations("home.ring");
  return (
    <span className="flex items-center gap-1.5 font-mono text-micro whitespace-nowrap text-text uppercase">
      <BrainCog className="size-3 text-brand" strokeWidth={2} />
      {t("aiMatch")}
    </span>
  );
}

function Chip({ children, style }: { children: React.ReactNode; style: React.CSSProperties }) {
  return (
    <div className="absolute -translate-x-1/2 -translate-y-1/2" style={style}>
      <TechChip>{children}</TechChip>
    </div>
  );
}

function StatusText({ complete, status }: { complete: boolean; status: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={complete ? "done" : status}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2, ease: ease.standard }}
        className="flex items-center gap-1.5 font-mono text-micro whitespace-nowrap uppercase"
      >
        {complete ? (
          <span className="grid size-3.5 place-items-center rounded-full bg-success text-on-primary">
            <Check className="size-2.5" strokeWidth={3} />
          </span>
        ) : (
          <span className="size-2 rounded-full border border-text-secondary" />
        )}
        <span className={complete ? "text-success-text" : "text-text"}>{status}</span>
      </motion.span>
    </AnimatePresence>
  );
}

/** The central "chain card", the exchange-bd counterpart of a payment card. */
function ChainCard({ nodes, complete, step }: { nodes: readonly ChainNode[]; complete: boolean; step: number }) {
  const t = useTranslations("home.ring");
  const n = nodes.length;
  const done = complete ? n : step;
  return (
    <div className="flex size-full flex-col justify-between rounded-[12px] border border-border bg-surface p-[7%]">
      <div className="flex items-start justify-between">
        {/* chip glyph */}
        <BrainCog />
        <span className="text-subhead-strong font-bold tracking-[-0.04em] text-text">{site.name}</span>
      </div>
      <div className="flex gap-1">
        {nodes.map((node, i) => (
          <span
            key={node.user.id}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-300",
              complete ? "bg-success" : i < step ? "bg-text" : i === step ? "bg-text-tertiary" : "bg-border",
            )}
          />
        ))}
      </div>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-caption text-text-tertiary">{t("chain")}</p>
          <p className="mt-0.5 truncate font-mono text-code text-text">{nodes.map((x) => x.user.name).join(" → ")}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-caption text-text-tertiary">{t("handoffs")}</p>
          <p className={cn("mt-0.5 font-mono text-code", complete ? "text-success-text" : "text-text")}>
            {t("progress", { done, total: n })}
          </p>
        </div>
      </div>
    </div>
  );
}

function Module({
  node,
  from,
  active,
  received,
  compact = false,
}: {
  node: ChainNode;
  from: ChainNode;
  active: boolean;
  received: boolean;
  compact?: boolean;
}) {
  const t = useTranslations("home.ring");
  return (
    <div
      className={cn(
        "relative bolts bolts-sm flex size-full gap-[6%] rounded-card border bg-surface p-2 transition-[border-color] duration-300",
        active ? "border-text" : "border-border",
        compact && "items-center gap-3",
      )}
    >
      <div className={cn("relative shrink-0 overflow-hidden rounded-md bg-surface-muted", compact ? "size-14" : "h-full w-[40%]")}>
        <Image
          src={node.gives.image}
          alt=""
          fill
          sizes="120px"
          unoptimized={node.gives.image.startsWith("blob:")}
          className="object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <span className="flex min-w-0 items-center gap-1.5">
          {compact && <UserAvatar name={node.user.name} size="sm" />}
          <span className="truncate text-subhead-strong text-text">{node.user.name}</span>
        </span>
        <span className="truncate font-mono text-micro text-text-secondary uppercase">{t("gives", { item: node.gives.title })}</span>
        <span
          className={cn(
            "flex min-w-0 items-center gap-1 font-mono text-micro uppercase transition-colors duration-300",
            received ? "text-success-text" : "text-text-tertiary",
          )}
        >
          {received && <Check className="size-3 shrink-0" strokeWidth={2.5} />}
          <span className="truncate">
            {received ? t("got", { item: from.gives.title }) : t("wants", { item: from.gives.title })}
          </span>
        </span>
      </div>
    </div>
  );
}

/** Code-editor style log of the chain; shows up to 4 lines around the active one. */
function ChainLog({ nodes, complete, step }: { nodes: readonly ChainNode[]; complete: boolean; step: number }) {
  const n = nodes.length;
  const lines = [
    { key: "match", state: "done" as const, render: () => <><Fn>ai</Fn><P>.</P><M>match</M><P>({"{ "}</P>people<P>: </P><S>{n}</S><P>{" })"}</P></> },
    ...nodes.map((node, i) => ({
      key: node.user.id,
      state: complete || i < step ? ("done" as const) : i === step ? ("active" as const) : ("pending" as const),
      render: () => (
        <>
          <Fn>{toVar(node.user.name)}</Fn>
          <P>.</P>
          <M>give</M>
          <P>(</P>
          <S>&quot;{node.gives.title.toLowerCase()}&quot;</S>
          <P>, </P>
          <Fn>{toVar(nodes[(i + 1) % n].user.name)}</Fn>
          <P>)</P>
        </>
      ),
    })),
    { key: "complete", state: complete ? ("done" as const) : ("pending" as const), render: () => <><Fn>chain</Fn><P>.</P><M>complete</M><P>()</P></> },
  ];
  const activeLine = complete ? lines.length - 1 : step + 1;
  const start = Math.max(0, Math.min(activeLine - 1, lines.length - 4));
  const visible = lines.slice(start, start + 4);

  return (
    <div className="w-full overflow-hidden rounded-[14px] border border-border bg-surface px-3 py-2.5">
      <ol className="font-mono text-code">
        {visible.map((line, k) => (
          <li
            key={line.key}
            className={cn("flex items-center gap-3 transition-opacity duration-300", line.state === "pending" && "opacity-40")}
          >
            <span className="w-3 shrink-0 text-right text-text-tertiary tabular-nums">{start + k + 1}</span>
            <span className="min-w-0 flex-1 truncate">{line.render()}</span>
            <span className="w-3 shrink-0">
              {line.state === "done" && <Check className="size-3 text-success-text" strokeWidth={2.5} />}
              {line.state === "active" && <span className="block size-1.5 rounded-full bg-text" />}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// tiny syntax-highlight helpers
const Fn = ({ children }: { children: React.ReactNode }) => <span className="text-text">{children}</span>;
const M = ({ children }: { children: React.ReactNode }) => <span className="text-brand">{children}</span>;
const S = ({ children }: { children: React.ReactNode }) => <span className="text-success-text">{children}</span>;
const P = ({ children }: { children: React.ReactNode }) => <span className="text-text-tertiary">{children}</span>;

function TravellingItem({ image, path }: { image: string; path: Pt[] }) {
  const t = useMotionValue(0);
  const left = useTransform(t, (v) => pct(along(path, v).x, W));
  const top = useTransform(t, (v) => pct(along(path, v).y, H));

  useEffect(() => {
    const controls = animate(t, 1, { duration: TRAVEL_S, ease: [0.45, 0, 0.25, 1] });
    return () => controls.stop();
  }, [t]);

  return (
    <motion.div
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
      style={{ left, top }}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: [0.6, 1.08, 1, 1, 0.6], opacity: [0, 1, 1, 1, 0] }}
      transition={{ duration: TRAVEL_S, times: [0, 0.12, 0.25, 0.88, 1] }}
    >
      <div className="relative size-11 overflow-hidden rounded-md border-2 border-text bg-surface">
        <Image src={image} alt="" fill sizes="44px" unoptimized={image.startsWith("blob:")} className="object-cover" />
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Compact (stacked) diagram for narrow containers
// ---------------------------------------------------------------------------
function CompactDiagram({ nodes, uid, complete, giver, receiver, received, status, step }: DiagramState) {
  const n = nodes.length;
  const trace = complete ? "bg-success" : "bg-border-strong";

  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-background px-7 py-6">
      {/* hatched edge strips */}
      <svg className="absolute inset-y-0 left-0 h-full w-4" aria-hidden="true">
        <defs>
          <pattern id={`${uid}-hatch-c`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="7" strokeWidth="1" className="stroke-border-strong" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${uid}-hatch-c)`} opacity="0.7" />
      </svg>
      <svg className="absolute inset-y-0 right-0 h-full w-4" aria-hidden="true">
        <rect width="100%" height="100%" fill={`url(#${uid}-hatch-c)`} opacity="0.7" />
      </svg>
      <span className="absolute inset-y-0 left-4 w-px bg-border" />
      <span className="absolute inset-y-0 right-4 w-px bg-border" />

      <div className="flex flex-col items-center">
        <TechChip>
          <AiMatchLabel />
        </TechChip>
        <span className={cn("h-5 w-[5px] border-x transition-colors duration-300", complete ? "border-success" : "border-border-strong")} />

        <div className="aspect-[1.75] w-full max-w-[340px] rounded-[18px] border border-border bg-background p-[6px]">
          <ChainCard nodes={nodes} complete={complete} step={step} />
        </div>

        <span className={cn("h-5 w-px transition-colors duration-300", trace)} />
        <span className={cn("h-px w-1/2 transition-colors duration-300", trace)} />

        <div className="mt-4 grid w-full grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
          {nodes.map((node, i) => (
            <div key={node.user.id} className="h-[76px]">
              <Module
                node={node}
                from={nodes[(i - 1 + n) % n]}
                active={i === giver || i === receiver}
                received={received(i)}
                compact
              />
            </div>
          ))}
        </div>

        <span className={cn("mt-4 h-5 w-[5px] border-x transition-colors duration-300", complete ? "border-success" : "border-border-strong")} />
        <TechChip>
          <StatusText complete={complete} status={status} />
        </TechChip>
      </div>
    </div>
  );
}
