import type { ChainNode } from "@/components/shared/ChainRing";
import { heroRing, marketplaceItems, users, type ItemCategory } from "@/constant/mock-items";
import { itemTitle, personName, thingName } from "@/lib/mock-copy";
import type { CreateBondRequestInput, GeoPoint } from "@/store/features/bond-request/bond-request-types";

/**
 * A next-intl translator (`useTranslations(ns)` or `getTranslations(ns)`).
 * Text is resolved at render time, so the draft holds only keys and user input
 * and restores correctly in any language (MASTER.md §4d).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- accepts every next-intl translator flavour
export type Translate = (key: any, values?: any) => string;

/** Stored values (kept stable for saved drafts); labels are `onboarding.details.conditions.<key>`. */
export type Condition = "New" | "Like new" | "Good" | "Fair";
export const CONDITIONS: readonly Condition[] = ["New", "Like new", "Good", "Fair"];
export const conditionKey = { New: "new", "Like new": "likeNew", Good: "good", Fair: "fair" } as const satisfies Record<Condition, string>;

/** Suggestion chips per category (labels: `onboarding.want.suggestions.<category>.<key>`), in display order. */
export const WANT_SUGGESTIONS = {
  electronics: ["headphones", "smartwatch", "keyboard", "speaker"],
  books: ["novels", "textbooks", "comics", "poetry"],
  sports: ["football", "runningShoes", "bicycle", "backpack"],
  music: ["guitar", "ukulele", "speaker", "keyboard"],
  home: ["lamp", "plant", "stool", "desk"],
} as const satisfies Record<ItemCategory, readonly string[]>;

/** "<category>.<key>", e.g. "sports.bicycle". */
export type WantSuggestion = string;

export function isWantSuggestion(value: string): boolean {
  const [category, key] = value.split(".");
  const keys = WANT_SUGGESTIONS[category as ItemCategory] as readonly string[] | undefined;
  return !!keys && keys.includes(key);
}

export type OnboardingDraft = {
  category: ItemCategory | null;
  photo: { src: string; uploaded: boolean } | null;
  title: string;
  condition: Condition | null;
  wantCategory: ItemCategory | null;
  /** Free text the user typed. Ignored while `wantSuggestion` is set. */
  wantText: string;
  /** A suggestion chip, stored as a key so it shows in the current language. */
  wantSuggestion: WantSuggestion | null;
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
  wantSuggestion: null,
  hub: null,
  courier: true,
};

/** Ids of forms submitted by the bottom bar's primary button (via the `form` attribute). */
export const ONBOARDING_FORM_IDS = {
  account: "onboarding-account-form",
  verify: "onboarding-verify-form",
} as const;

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
  { id: "verify", phase: 3 },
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

/** What the user wants, as display text: the chosen suggestion (translated) or what they typed. `t` = onboarding. */
export function wantText(d: Pick<OnboardingDraft, "wantText" | "wantSuggestion">, t: Translate): string {
  return d.wantSuggestion ? t(`want.suggestions.${d.wantSuggestion}`) : d.wantText.trim();
}

/** Sample photos offered when the user has no photo, preferring their category. `mt` = marketplace. */
export function samplePhotos(category: ItemCategory | null, mt: Translate) {
  const inCategory = marketplaceItems.filter((i) => i.category === category);
  const rest = marketplaceItems.filter((i) => i.category !== category);
  const seen = new Set<string>();
  return [...inCategory, ...rest]
    .filter((i) => (seen.has(i.image) ? false : (seen.add(i.image), true)))
    .slice(0, 4)
    .map((i) => ({ src: i.image, alt: itemTitle(mt, i) }));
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
 * `t` = onboarding, `mt` = marketplace translator. Matching uses translated titles,
 * so what the user typed in their own language still finds a fitting photo.
 */
export function buildDemoChain(d: OnboardingDraft, t: Translate, mt: Translate): DemoChain {
  const want = d.wantCategory ?? "electronics";
  const typed = wantText(d, t);
  const specific = typed.toLowerCase();
  const title = (i: (typeof marketplaceItems)[number]) => itemTitle(mt, i);

  const wanted = marketplaceItems.filter((i) => i.category === want);
  const fromB =
    (specific && wanted.find((i) => title(i).toLowerCase().includes(specific))) || wanted[0] || marketplaceItems[0];

  // Prefer a photo that matches what they typed, from any sample (e.g. "Bicycle").
  const photoPool: { title: string; image: string }[] = [
    ...marketplaceItems.map((i) => ({ title: title(i), image: i.image })),
    ...heroRing.map((n) => ({ title: thingName(mt, n.gives.thing), image: n.gives.image })),
  ];
  const receiveImage =
    (specific && photoPool.find((p) => p.title.toLowerCase().includes(specific))?.image) || fromB.image;

  const fromA =
    marketplaceItems.find(
      (i) => i.category !== want && i.category !== d.category && i.owner.id !== fromB.owner.id,
    ) ?? marketplaceItems[1];

  const memberA = fromA.owner.id === fromB.owner.id ? users.puspita : fromA.owner;
  const receiveTitle = typed || title(fromB);
  const nameA = personName(mt, memberA);
  const nameB = personName(mt, fromB.owner);

  return {
    nodes: [
      {
        user: { id: "you", name: t("chain.you") },
        gives: { title: d.title.trim() || t("details.yourItem"), image: d.photo?.src ?? fromA.image },
      },
      { user: { id: memberA.id, name: nameA }, gives: { title: title(fromA), image: fromA.image } },
      { user: { id: fromB.owner.id, name: nameB }, gives: { title: receiveTitle, image: receiveImage } },
    ],
    receive: { title: receiveTitle, image: receiveImage, from: nameB },
    memberA: nameA,
    memberB: nameB,
    aGives: title(fromA),
  };
}

/** Hub centres as GeoJSON **[longitude, latitude]** (API_WEBSITE.md §4). Labels: `common.hubs.<key>`. */
export const HUB_COORDINATES: Record<string, GeoPoint["coordinates"]> = {
  dhaka: [90.4125, 23.8103],
  chattogram: [91.7832, 22.3569],
  sylhet: [91.8687, 24.8949],
  khulna: [89.5403, 22.8456],
  rajshahi: [88.6042, 24.3745],
};

/** Hub keys in display order. */
export const HUBS = ["dhaka", "chattogram", "sylhet", "khulna", "rajshahi"] as const;

/** km. Courier opens the chain up to other cities (backend max 500). */
const RADIUS_LOCAL_KM = 30;
const RADIUS_COURIER_KM = 500;

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/**
 * Maps the onboarding draft to `POST /bond-request/create` (MASTER.md §5 step 11),
 * written in the user's current language. `t` = onboarding, `ct` = common.
 * The API has no image field yet, so the photo isn't sent.
 */
export function toBondRequestInput(d: OnboardingDraft, t: Translate, ct: Translate): CreateBondRequestInput {
  const hub = d.hub ?? "dhaka";
  const hubLabel = HUB_COORDINATES[hub] ? ct(`hubs.${hub}.label`) : hub;
  const category = (value: ItemCategory | null) => (value ? ct(`categories.${value}`) : "");
  const condition = d.condition ? t(`details.conditions.${conditionKey[d.condition]}`) : null;
  const offer = condition
    ? t("listing.offerWithCondition", { title: d.title.trim(), condition: condition.toLocaleLowerCase() })
    : d.title.trim();
  const want = wantText(d, t) || t("listing.wantCategory", { category: category(d.wantCategory) });
  const description = [
    t("listing.category", { category: category(d.category) }),
    condition ? t("listing.condition", { condition }) : "",
    t(d.courier ? "listing.handoffCourier" : "listing.handoff", { hub: hubLabel }),
  ]
    .filter(Boolean)
    .join(" ");

  return {
    offer: clip(offer, 500),
    want: clip(want, 500),
    description: clip(description, 1000),
    location: { type: "Point", coordinates: HUB_COORDINATES[hub] ?? HUB_COORDINATES.dhaka },
    radius: d.courier ? RADIUS_COURIER_KM : RADIUS_LOCAL_KM,
  };
}
