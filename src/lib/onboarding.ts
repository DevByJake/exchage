import type { ChainNode } from "@/components/shared/ChainRing";
import { heroRing, marketplaceItems, users, type ItemCategory } from "@/constant/mock-items";

export type Condition = "New" | "Like new" | "Good" | "Fair";

export type OnboardingDraft = {
  category: ItemCategory | null;
  photo: { src: string; uploaded: boolean } | null;
  title: string;
  condition: Condition | null;
  wantCategory: ItemCategory | null;
  wantText: string;
  hub: string | null;
  courier: boolean;
};

export const emptyDraft: OnboardingDraft = {
  category: null,
  photo: null,
  title: "",
  condition: null,
  wantCategory: null,
  wantText: "",
  hub: null,
  courier: true,
};

/** Step ids in order. `phase` drives the 3-segment progress bar (0 = roadmap, none = no bar). */
export const steps = [
  { id: "roadmap", phase: 0 },
  { id: "intro-1", phase: 1 },
  { id: "category", phase: 1 },
  { id: "details", phase: 1 },
  { id: "intro-2", phase: 2 },
  { id: "want", phase: 2 },
  { id: "location", phase: 2 },
  { id: "intro-3", phase: 3 },
  { id: "matching", phase: 3 },
  { id: "chain", phase: 3 },
  { id: "account", phase: 3 },
  { id: "success", phase: 3 },
] as const;

export type StepId = (typeof steps)[number]["id"];

/** Progress (0–1) of each of the 3 phases for the step at `index`. */
export function phaseProgress(index: number): [number, number, number] {
  return [1, 2, 3].map((phase) => {
    const inPhase = steps.filter((s) => s.phase === phase && s.id !== "success");
    const current = steps[index];
    if (current.phase > phase) return 1;
    if (current.phase < phase) return 0;
    const done = inPhase.findIndex((s) => s.id === current.id);
    return done < 0 ? 1 : done / inPhase.length;
  }) as [number, number, number];
}

export function isStepValid(id: StepId, d: OnboardingDraft): boolean {
  switch (id) {
    case "category":
      return d.category !== null;
    case "details":
      return d.photo !== null && d.title.trim().length >= 3 && d.condition !== null;
    case "want":
      return d.wantCategory !== null;
    case "location":
      return d.hub !== null;
    default:
      return true;
  }
}

/** Sample photos offered when the user has no photo, preferring their category. */
export function samplePhotos(category: ItemCategory | null) {
  const inCategory = marketplaceItems.filter((i) => i.category === category);
  const rest = marketplaceItems.filter((i) => i.category !== category);
  const seen = new Set<string>();
  return [...inCategory, ...rest]
    .filter((i) => (seen.has(i.image) ? false : (seen.add(i.image), true)))
    .slice(0, 4)
    .map((i) => ({ src: i.image, alt: i.title }));
}

export type DemoChain = {
  nodes: ChainNode[];
  /** What the user receives (from member B). */
  receive: { title: string; image: string; from: string };
  memberA: string;
  memberB: string;
  aGives: string;
};

/**
 * Deterministic demo chain from sample data (MASTER.md §5):
 * You → A (A wants your item) · A → B (an item from another category) · B → You (your wanted category).
 */
export function buildDemoChain(d: OnboardingDraft, youLabel: string): DemoChain {
  const want = d.wantCategory ?? "electronics";
  const specific = d.wantText.trim().toLowerCase();

  const wanted = marketplaceItems.filter((i) => i.category === want);
  const fromB =
    (specific && wanted.find((i) => i.title.toLowerCase().includes(specific))) || wanted[0] || marketplaceItems[0];

  // Prefer a photo that matches what they typed, from any sample (e.g. "Bicycle").
  const photoPool: { title: string; image: string }[] = [...marketplaceItems, ...heroRing.map((n) => n.gives)];
  const receiveImage =
    (specific && photoPool.find((p) => p.title.toLowerCase().includes(specific))?.image) || fromB.image;

  const fromA =
    marketplaceItems.find(
      (i) => i.category !== want && i.category !== d.category && i.owner.id !== fromB.owner.id,
    ) ?? marketplaceItems[1];

  const memberA = fromA.owner.id === fromB.owner.id ? users.puspita : fromA.owner;
  const receiveTitle = d.wantText.trim() || fromB.title;

  return {
    nodes: [
      { user: { id: "you", name: youLabel }, gives: { title: d.title.trim() || "Your item", image: d.photo?.src ?? fromA.image } },
      { user: { id: memberA.id, name: memberA.name }, gives: { title: fromA.title, image: fromA.image } },
      { user: { id: fromB.owner.id, name: fromB.owner.name }, gives: { title: receiveTitle, image: receiveImage } },
    ],
    receive: { title: receiveTitle, image: receiveImage, from: fromB.owner.name },
    memberA: memberA.name,
    memberB: fromB.owner.name,
    aGives: fromA.title,
  };
}
