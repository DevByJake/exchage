// All landing-page copy (MASTER.md §5). Keep copy here, not in JSX.
import type { CodeLine } from "@/components/shared/blueprint/CodeBlock";

export const hero = {
  label: "AI-matched exchange chains",
  titleLine1: "Trade what you have.",
  titleLine2: "Get what you need.",
  body: "List something you no longer use. Our AI finds a chain of people where everyone gives one item and gets the one they want. No money, no perfect match needed.",
  primaryCta: "Start exchanging",
  secondaryCta: "See how it works",
  stageCaption: "Matched by AI · 3-person chain · Dhaka · Chattogram · Sylhet",
  stageNote: "No money involved",
  ringComplete: "Exchange complete",
} as const;

export const marketplace = {
  eyebrow: "Marketplace",
  title: "Things people are offering now.",
  body: "A preview of items listed for exchange. Sign up and our AI shows which chains yours fits into.",
  wantsLabel: "Wants",
  featuredLabel: "Featured",
  listedLabel: (days: number) => (days === 0 ? "Listed today" : `Listed ${days}d ago`),
  cta: "Browse all items",
  viewLabel: "View item",
  empty: "Nothing here yet",
  emptyHint: "Try another category or tab.",
  previewCount: 6,
} as const;

export const problem = {
  eyebrow: "The problem",
  title: "Direct swaps rarely match.",
  body: "You have a camera and want a bicycle. The person with the bicycle wants a guitar. A 1-to-1 swap stops here.",
  failLabel: "Case A · 1-to-1 swap",
  failNote: "Wants don't line up. No deal.",
  noMatch: "No match",
  successLabel: "Case B · Exchange chain",
  successNote: "Add one more person and everyone gets what they want.",
  aiMatch: "AI match",
  wants: "Wants",
} as const;

export const howItWorks = {
  eyebrow: "How it works",
  title: "Three steps. No money.",
  steps: [
    {
      title: "List",
      body: "Add what you have and what you want. Photos, condition and area take a minute.",
      code: [[["id", "listing"], ["p", "."], ["m", "create"], ["p", "({ "], ["id", "have"], ["p", ": "], ["s", '"camera"'], ["p", " })"]]] as CodeLine[],
    },
    {
      title: "AI match",
      body: "Our AI looks across everyone's listings and wants to build a chain of 3 to 10 people where every want is met.",
      code: [[["id", "ai"], ["p", "."], ["m", "match"], ["p", "({ "], ["id", "people"], ["p", ": "], ["s", '"3–10"'], ["p", " })"]]] as CodeLine[],
    },
    {
      title: "Hand off",
      body: "Everyone confirms, then hands over their item in person or by courier, and rates the exchange.",
      code: [[["id", "chain"], ["p", "."], ["m", "handoff"], ["p", "({ "], ["id", "confirm"], ["p", ": "], ["s", "true"], ["p", " })"]]] as CodeLine[],
    },
  ],
} as const;

export const chains = {
  eyebrow: "Exchange chains",
  title: "Chains go further than swaps.",
  body: "Our AI can link many people at once, and the bigger the chain, the more wants it meets. Here's a five-person chain from start to finish.",
  stepLabel: (giver: string, item: string, receiver: string) =>
    `${giver} gives the ${item.toLowerCase()} to ${receiver}.`,
  complete: "Chain complete",
  done: "Everyone gave one thing. Everyone got what they wanted.",
} as const;

export const trust = {
  eyebrow: "Trust & safety",
  title: "Built so every hand-off feels safe.",
  body: "A chain only works if everyone trusts it. These are the rules every exchange follows.",
  rows: [
    {
      title: "Verified profiles",
      body: "Every member confirms a phone number. ID checks unlock bigger exchanges.",
    },
    {
      title: "Trust score",
      body: "Each completed exchange and rating builds a score others can see before they agree.",
    },
    {
      title: "Chains lock together",
      body: "Nothing moves until every person in the chain has confirmed their part.",
    },
    {
      title: "Help when it goes wrong",
      body: "If a hand-off fails, our team steps in and the chain is re-matched.",
    },
  ],
  card: {
    name: "Puspita",
    area: "Sylhet",
    scoreLabel: "Trust score",
    score: 92,
    stats: [
      { label: "Exchanges", value: "14" },
      { label: "On-time hand-offs", value: "100%" },
    ],
    verified: "Phone & ID verified",
    sample: "Sample profile",
    log: [
      [["id", "verify"], ["p", "."], ["m", "phone"], ["p", "()"], ["s", "  ✓"]],
      [["id", "verify"], ["p", "."], ["m", "id"], ["p", "()"], ["s", "  ✓"]],
      [["id", "chain"], ["p", "."], ["m", "lock"], ["p", "("], ["s", "all_confirmed"], ["p", ")"]],
    ] as CodeLine[],
  },
} as const;

export type ChatSide = "you" | "them";
export type ChatMessage =
  | { kind: "system"; text: string; tone?: "success" }
  | { kind: "text"; from: ChatSide; text: string }
  | { kind: "item"; from: ChatSide; text?: string; item: { title: string; image: string; condition: string } }
  | { kind: "proposal"; title: string; lines: string[] };

export const community = {
  eyebrow: "Community",
  title: "Talk it through, one to one.",
  body: "Once our AI connects you with someone in your chain, a private chat opens between the two of you. Ask questions, share photos and agree on the hand-off.",
  points: [
    {
      title: "Private 1:1 chat",
      body: "Opens only after you're connected, just you and your exchange partner.",
    },
    {
      title: "Local hubs",
      body: "Meet at public spots in your city, listed in the app.",
    },
    {
      title: "Courier hand-offs",
      body: "Long-distance links ship with tracked delivery.",
    },
  ],
  chat: {
    label: "Demo chat",
    you: "Manik",
    them: "Puspita",
    connectionsLabel: "Connections",
    connections: [
      { name: "Puspita", item: "/images/items/camera.webp", preview: "You: Saturday 4 pm works for me.", role: "Receives your camera", active: true, unread: false },
      { name: "Hossain", item: "/images/items/bicycle.webp", preview: "Bicycle goes out by courier tomorrow.", role: "Sends you a bicycle", active: false, unread: true },
    ],
    headerStatus: "Connected by AI · receives your camera",
    aiChip: "AI match",
    contextLabel: "You give",
    contextItem: { title: "Mirrorless camera", image: "/images/items/camera.webp" },
    composer: "Message Puspita…",
    messages: [
      { kind: "system", text: "Connected by AI: you give your camera to Puspita." },
      { kind: "text", from: "them", text: "Hi Manik! Really excited about the camera. Is it the one with two lenses?" },
      {
        kind: "item",
        from: "you",
        text: "Yes, plus the original strap.",
        item: { title: "Mirrorless camera", image: "/images/items/camera.webp", condition: "Like new" },
      },
      { kind: "text", from: "them", text: "Any marks or scratches I should know about?" },
      { kind: "text", from: "you", text: "Just a small scuff on the strap. Both lenses are spotless." },
      { kind: "text", from: "them", text: "Perfect. Could we meet at the Dhanmondi hub on Saturday?" },
      { kind: "text", from: "you", text: "Saturday 4 pm works for me." },
      { kind: "proposal", title: "Hand-off", lines: ["Sat 4:00 pm · Dhanmondi hub", "Mirrorless camera · Manik → Puspita"] },
      { kind: "system", text: "Both confirmed. Hand-off scheduled.", tone: "success" },
    ] as ChatMessage[],
  },
} as const;

export const faq = {
  eyebrow: "FAQ",
  title: "Questions, answered.",
  body: "Everything people usually ask before their first exchange.",
  contactLabel: "Still have a question?",
  contactCta: "Email us",
  items: [
    {
      q: "Is exchange-bd really free?",
      a: "Yes. Listing items, getting matched and completing exchanges is free. No money changes hands between members either: you give one item and get one back.",
    },
    {
      q: "How does the AI decide who's in my chain?",
      a: "Our AI looks at what everyone has and wants, along with category, condition and hand-off area, then builds the shortest chain where every want is met. You always see the whole chain before anything is agreed.",
    },
    {
      q: "Can I say no to a match?",
      a: "Yes. Nothing is final until every person in the chain confirms. If you decline, our AI looks for a different chain for you and re-matches the others.",
    },
    {
      q: "What if someone doesn't hand over their item?",
      a: "Chains only lock when everyone has confirmed, and every member has a verified phone number. If a hand-off fails, report it and our team steps in while the rest of the chain is re-matched. Members who don't follow through lose trust score and can be removed.",
    },
    {
      q: "How long does it take to find a chain?",
      a: "It depends on what you list and what you want. Popular categories in big cities tend to match sooner; rarer items can take longer. We'll notify you as soon as our AI finds a chain.",
    },
    {
      q: "Do I have to meet people in person?",
      a: "No. Most hand-offs happen at public meeting spots in your city, but when a chain crosses cities you can send your item by tracked courier. You choose what you're comfortable with.",
    },
    {
      q: "Who pays for courier delivery?",
      a: "Each person pays to send their own item, so costs even out across the chain. You'll see the estimated cost before you confirm.",
    },
    {
      q: "What can't I list?",
      a: "Anything illegal, unsafe or counterfeit, including weapons, drugs, medicines, food, live animals and stolen goods. Items must be yours and match their description and photos.",
    },
    {
      q: "Is it only available in Bangladesh?",
      a: "For now, yes. We're starting with hubs in Dhaka, Chattogram, Sylhet, Khulna and Rajshahi, and we'll open more cities and countries as the community grows.",
    },
  ],
} as const;

export const finalCta = {
  label: "Free to join",
  chip: "AI match ready",
  title: "Your next exchange is already out there.",
  body: "Create an account, list one item, and see which chains you fit into.",
  cta: "Start exchanging",
} as const;
