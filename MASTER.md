# exchange-bd: Master Guide

> Single source of truth for building the exchange-bd website.
> Every page, section and component must follow this file. If code and this file disagree, this file wins. Update the file first, then the code.

Status: **v2** (2026-11-28). The design direction changed to a minimal, editorial, motion-first style. The concept (§1) is unchanged.

---

## 1. Core concept

### What it is
**exchange-bd** is a barter platform for **physical items**. People list what they **have** and what they **want**. They don't need a direct 1-to-1 match: the matching engine finds an **exchange chain** (a "bond ring") of 3 to 10 people where everyone gives one item and receives the item they want.

> Example ring: Manik offers a Camera and wants a Bicycle. Hossain offers a Bicycle and wants a Guitar. Puspita offers a Guitar and wants a Camera. All three get what they want, and no money changes hands.

### Audience
- **Bangladesh first** (local hubs such as Dhaka and Chattogram, meet-up or courier hand-offs), **designed to scale globally**.
- English UI now. Keep all copy in one place (`src/constant/`) so Bangla can be added later.
- Mobile-first: most BD users arrive on a phone.

### Key terms (use these words consistently in UI copy)
| Term | Meaning |
|---|---|
| Listing | An item a user offers |
| Want | An item a user is looking for |
| Exchange chain / Bond ring | A matched loop of 2–10 users |
| Hand-off | The physical delivery step of a chain |
| Trust score | Reputation built from completed exchanges |
| AI matching | Our AI builds the exchange chains from everyone's listings and wants |

### AI matching (how we talk about it)
Matching is done by **our AI**. Users should understand this from the hero, How it works, the chain visual and onboarding.
- Say "our AI" or "AI matching". Don't name models or vendors, and make no claims about accuracy or speed numbers.
- In the chain visual, the top chip reads **"AI match"** with a lucide `BrainCog` icon in `brand` (the visual's one blue highlight), and the log starts with `ai.match({ people: n })`.
- Onboarding's matching step says "Our AI is finding your chain" and shows a small "AI" badge.

### Current scope
1. **Landing page** (`/`)
2. **Sign-up onboarding** (`/signup`): an Airbnb-style multi-step flow that works like a product demo and ends in account creation (§5).
3. **Auth pages:** `/login`, `/forgot-password`, `/reset-password`

Later (planned, not built yet): dashboard, my listings, marketplace/browse, chain detail, profile, messages.

### Landing page story
See §5 for the section order and specs.

---

## 2. Design system

### Direction
Minimal, editorial and motion-first, like a premium creative studio rather than a SaaS dashboard.
- Typography does the heavy lifting: very large, tight, medium-weight headlines with lots of whitespace around them.
- A neutral, nearly monochrome palette. One restrained blue accent is used only for links, focus and active states.
- **Item previews are the visual focus.** Real photos sit in clean bordered cards.
- Motion is fast, purposeful and staggered. Nothing bounces.

> **Inspiration only.** We borrow the *style* of minimal editorial marketplaces (motionsites.ai was the reference). We do **not** copy any site's copy, navigation, content, logos or layouts one-to-one. All content stays exchange-bd's: items, chains and people.

### Design language
- **Surfaces:** a light-gray page (`background`) with white `surface` cards on top. Sections are separated by spacing, with occasional thin borders.
- **Cards (image-cover cards):** the photo **covers the whole card** (`object-cover`, 4:5), radius **16** (`rounded-card`), 1px `border`, **no shadow**, `overflow-hidden`.
  - **Top-left:** chips for the category (`surface` pill) and "Featured" (ink pill).
  - **Top-right:** a round arrow button, always visible.
  - **Bottom:** a **solid `surface` info panel inset 12px** from the card edges, radius 12, with a bold title, the details and an owner row. A solid panel (not a gradient scrim) keeps text readable on any photo.
  - Used by marketplace items (`ItemCard`).
- **Headings:** **bold (700)** with tight negative tracking (about −0.04em, and −0.055em for the hero). Card titles, buttons and nav are semibold (600).
- **Labels / eyebrows:** small UPPERCASE `text-label` (600) in `text-tertiary`. Use them sparingly.
- **Buttons** (pill, `rounded-full`):
  - `primary`: dark ink background with white text (light ink with dark text in dark mode)
  - `secondary`: `surface` background, 1px border, dark text
  - `ghost`: text only
  - `success`: green, **only** for confirm-exchange or chain-complete actions
  - **Sizes:** default 48px, small 44px (the touch-target minimum).
- **Filter pills:** compact, `rounded-full`. Inactive is `surface-muted` with secondary text; active is **ink background with white text**. The active pill slides between options (Motion `layoutId`).
- **Tabs** (Featured / Popular / Recent): text tabs with an underline indicator that slides.
- **Inputs:** `surface` background, 1px border. On focus, the border turns `brand` with a 3px `brand-soft` ring. Every input has a visible label.
- **Avatars:** rounded squares (radius 6–12), neutral `surface-muted` background, never circles.
- **No hover effects and no shadows, anywhere.** Elements look the same with or without the mouse over them: no colour, border, underline, lift, zoom or reveal changes on hover, and no `box-shadow` on cards, buttons, menus, dialogs or toasts. Separation comes from borders, surfaces and spacing.
  - Keep **keyboard focus rings** (`focus-visible`, `brand`) for accessibility.
  - Keep **press feedback** (`active:scale-[0.98]`), because pressing is not hovering.
  - Nothing may be hidden until hover; every control is always visible.
- **Avoid:**
  - hover effects and shadows (see above)
  - gradients of any kind (backgrounds, text, blobs)
  - glassmorphism, except the header's light background blur
  - oversized radii (cards are 16, panels 24, nothing bigger)
  - icons on coloured tiles, and decorative icons
  - emoji in the UI
  - fake stats, logo walls, testimonials
  - more than one accent colour per screen

### Colours (light / dark)
| Token (CSS var) | Light | Dark | Use |
|---|---|---|---|
| `--background` | #F5F5F5 | #0A0A0A | Page |
| `--surface` | #FFFFFF | #141414 | Cards, header, inputs, dialogs |
| `--surface-muted` | #EEEEEE | #1F1F1F | Inactive pills, image wells, grouped rows |
| `--surface-dark` | #171717 | #171717 | Dark sections and panels (same in both themes) |
| `--surface-inverse` | #171717 | #F5F5F5 | Toasts |
| `--text` | #171717 | #F5F5F5 | Headlines, primary content |
| `--text-secondary` | #737373 | #A3A3A3 | Descriptions |
| `--text-tertiary` | #A3A3A3 | #737373 | Labels, hints, placeholders |
| `--border` | #E5E5E5 | #262626 | Card outlines, dividers |
| `--border-strong` | #C5C5C5 | #404040 | Stronger outlines (empty states, chain-ring track) |
| `--primary` | #171717 | #F5F5F5 | Primary buttons, active pills (ink) |
| `--on-primary` | #FFFFFF | #171717 | Text on primary |
| `--brand` | #1A40FF | #5470FF | **Sparingly:** links, focus rings, active indicators, key highlights |
| `--brand-soft` | #E8ECFF | #151C3D | Focus ring halo, subtle brand backgrounds |
| `--success` | #16A36A | #2FC191 | Chain complete / exchange confirmed only |
| `--success-text` | #12804F | #4ADBA9 | Green text |
| `--success-soft` | #DDF5EA | #0F2E22 | Success backgrounds |
| `--warning` | #F59E0B | #F59E0B | Pending |
| `--danger` | #E5484D | #F2555A | Errors, destructive actions |
| `--scrim` | rgba(0,0,0,.45) | rgba(0,0,0,.6) | Modal backdrop |

**Rules**
- Never hard-code hex values or Tailwind palette colours (`indigo-500`, `gray-950`, `slate-*`, `white`, `black`) in components. Use only token classes.
- **Blue is rare.** It may appear on links, focus, the active tab underline and at most one highlight per section. Don't make whole sections or buttons blue.
- Appearance setting: System / Light / Dark (default System). The switch lives in the footer and the mobile menu.
- **Dark sections:** add the `dark` class to a `bg-surface-dark` container, so every token inside flips to its dark value automatically (`<Section tone="dark">`).
- **shadcn mapping** (in `globals.css`):
  - `--foreground` → `--text`
  - `--muted` → `--surface-muted`
  - `--muted-foreground` → `--text-secondary`
  - `--accent` → `--surface-muted` (shadcn's hover colour, not our blue)
  - `--card` → `--surface`
  - `--popover` → `--surface`
  - `--input` → `--border`
  - `--ring` → `--brand`
  - `--destructive` → `--danger`

### Typography: Geist
| Variant | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| `hero` | clamp(48px, 8vw, 112px) / 0.98 | 700 | −0.055em | Hero headline only |
| `display` | clamp(34px, 4.6vw, 64px) / 1.02 | 700 | −0.04em | Section headings |
| `headline` | clamp(26px, 2.9vw, 42px) / 1.15 | 700 | −0.035em | Large statements inside sections (chain steps) |
| `title1` | 28 / 34 | 700 | −0.03em | Big statements inside sections |
| `title2` | 22 / 28 | 700 | −0.02em | Card headings (large) |
| `title3` | 18 / 24 | 700 | −0.015em | Card headings |
| `body` | 16 / 1.65 | 400 | −0.005em | Paragraphs |
| `body-strong` | 16 / 1.5 | 600 | −0.01em | Emphasis |
| `callout` | 15 / 1.5 | 600 | −0.01em | Buttons |
| `subhead` | 14 / 1.55 | 400 | 0 | Secondary text |
| `subhead-strong` | 14 / 1.45 | 600 | 0 | Nav, small buttons |
| `caption` | 12 / 16 | 500 | 0 | Metadata |
| `label` | 11 / 14 | 600 | +0.06em (use with `uppercase`) | Eyebrows, category labels, chips |
| `micro` | 10 / 14 | 500 | +0.08em (with `font-mono uppercase`) | Diagram labels in the chain visual |
| `code` | 12 / 1.6 | 400 | 0 (with `font-mono`) | Chain log lines in the chain visual |

- Each variant is a Tailwind utility (`text-title1`, …) defined in `globals.css`, and must also be listed in `cn()` (§3).
- Weights come from the variant. Don't add `font-*` classes on top, except `font-bold` on the logo wordmark.
- Load Geist with `next/font/google` (`Geist`, variable `--font-geist`).
- **Geist Mono** (`font-mono`, variable `--font-geist-mono`) is for **technical accents only**: section eyebrows, labels inside blueprint panels, chips, code lines and small metadata (e.g. "Listed 3d ago"). Never use it for body copy, headings or buttons.

### Chain visual (`ChainRing`): circuit-diagram style
The exchange chain is drawn like a technical blueprint or circuit board. It is the signature visual used in the hero, the Chains section and onboarding.
- **Canvas:** a `background` panel with a 1px border and radius 24. Inside are hairline frame lines, dashed vertical guides, hatched edge strips (SVG pattern) and small "pin rows". All decoration is in `border`/`border-strong` and `aria-hidden`.
- **Centre "chain card":** a white card (logo, chip glyph, member names, "n/N" progress) inside a double-border ring (outer `background` + border, inner `surface` + border). The double ring replaces the reference's drop shadow; there are still **no shadows**.
- **Top chip:** "AI match" with a `BrainCog` icon in `brand`. **Bottom chip:** the status ("Hand-off 2 of 3", then a green dot with "Chain complete"). Both are small double-ring pills with mono `micro` text.
- **Member modules:** a bordered box with the item photo (cover), name, "Gives …" and "Wants … / ✓ Got …". They are wired to the card by orthogonal circuit traces (1px, non-scaling).
  - **During a hand-off:** the giver and receiver modules and their traces turn ink, and the item photo travels giver → card → receiver.
  - **When the chain completes:** all traces turn `success`.
- **Chain log:** a code-editor style panel (line numbers, mono `code`) that ticks each hand-off: `manik.give("camera", puspita) ✓`. It shows up to 4 lines around the active one.
- **Responsive (container queries):**
  - **≥672px container:** the wide diagram (absolute layout on a 1000×540 grid, with modules alternating left/right).
  - **Narrower:** a stacked version (MATCH → card → 2-column modules → status), with no travelling item and no log.
- **Accessibility:** the drawing is `aria-hidden`. A visually hidden ordered list describes every hand-off and the status.
- **Reduced motion:** no travelling item; states change instantly.

### Blueprint system (site-wide)
The chain visual's circuit/blueprint language is used across the landing page, so the whole site reads as one system. Shared primitives live in `components/shared/blueprint/`:
- **`BlueprintCanvas`:** a `background` panel (1px border, radius 24) with hatched edge strips, hairline frame lines and optional dashed vertical guides. Content sits inside the frame.
- **`TechChip`:** a double-ring pill (outer `background` + border, inner `surface` + border) with four corner dots and mono `micro` text. Use it for status and labels such as "AI match", "No match" or "AI match ready".
- **`CodeBlock`:** code-editor lines (line numbers, mono `code`, token colours: identifiers `text`, methods `brand`, strings `success-text`, punctuation `text-tertiary`). Code is always illustrative and short (1–4 lines).
- **Traces:** 1px orthogonal lines (`border-strong`; `success` when complete; `danger` only for a "no match" break), with small square pins at the ends.
- **Section eyebrows:** a mono `micro` uppercase label with a 6px ink square marker (`SectionHeading`).

Usage per section:
- **Problem:** two canvases (broken 1-to-1 trace with a "No match" chip, vs a 3-item loop around an "AI match" chip).
- **How it works:** a wired pipeline of three modules, each with a one-line `CodeBlock`.
- **Trust:** spec modules ("SAFE-01"…), plus a double-ring score card with a verification log.
- **Community:** a full-width 1:1 connection chat preview on a canvas (two-pane double-ring window, mono labels, AI system messages).
- **Final CTA:** a dark panel with hatching, guides and an "AI match ready" chip.

### Spacing, layout & shape
- **Spacing:** 4, 8, 12, 16, 24, 32, 48, 64, 96, 120.
- **Container:** max width **1440px**, gutter 20px on mobile and 32px from `md` (`<Container>`).
- **Section padding:** `py-20 md:py-28 lg:py-32`. The hero uses 120px-scale spacing.
- **Radius:**
  - sm 6 (avatars, small chips)
  - md 12 (inputs, image wells)
  - card 16 (cards)
  - xl 24 (large panels, dialogs)
  - full (buttons, pills)
- **Touch targets:** at least 44×44px.

### Motion
- **Easing:**
  - standard `cubic-bezier(.2,.8,.2,1)`
  - smooth `cubic-bezier(.16,1,.3,1)` (reveals)
- **Durations:**
  - 180–300ms for UI
  - the chain-ring hand-off travel is a storytelling animation, about 1.1s per step
- **Hero entrance:** label, then heading, then paragraph, then CTAs, staggered about 120ms apart. Each element fades up from 24px.
- **Scroll reveals:** fade up 24px, once per element (`<Reveal>`).
- **Hover:** none (see Design language). Motion is used for entrances, reveals, tab/pill transitions and the chain ring only.
- **Never:** bounce, spring overshoot above 1.08, continuous decorative loops (the hero chain ring is the one allowed loop), or animation without a purpose.
- **Reduced motion:** Motion's `MotionConfig reducedMotion="user"` plus a global CSS rule that removes transitions. The chain ring shows its static completed state.

### Patterns
- **Overlays:** the mobile menu is a full-width panel that fades in and slides down from the top. Dialogs are centred on desktop and bottom sheets on mobile (`<ResponsiveSheet>`, later).
- **Every data view has four states:** loading skeleton → error with Retry → empty state (icon, title and hint) → content.
- **Forms:** labels above fields and inline errors below them. The primary button is full-width on mobile.
- **Icons:** lucide only, `size-4`/`size-5`, `strokeWidth={1.5}` to `1.75`. Use them only where they carry meaning.
- **Toasts:** a dark pill (`bg-surface-inverse text-background`), bottom-centre.

### Tone of voice
Short, plain and confident. Talk about **items and people**, not "solutions". Use no hype numbers we can't back up.

---

## 3. Packages

### Use
| Package | Purpose |
|---|---|
| `next` 16 (App Router), `react` 19, `typescript` | Framework |
| `tailwindcss` v4 + `@tailwindcss/postcss` | Styling; tokens live in `globals.css` via `@theme` (no `tailwind.config`) |
| `shadcn` + `radix-ui` | Accessible primitives (button, input, dialog, dropdown, tabs…), restyled to this guide |
| `class-variance-authority`, `clsx`, `tailwind-merge` | Component variants and `cn()` |
| `lucide-react` | The only icon set |
| `motion` (`motion/react`) | Entrances, reveals, layout transitions, chain-ring animation |
| `tw-animate-css` | Enter/exit animations for Radix overlays |
| `next-themes` | System / Light / Dark |
| `sonner` | Dark-pill toasts |
| `vaul` (shadcn `drawer`) | Mobile bottom sheets (when needed) |
| `react-hook-form` + `zod` + `@hookform/resolvers` | Auth forms and validation |

### Rules
- Don't add a new dependency without adding it to this table first.
- No other UI kits (MUI, Chakra, DaisyUI, Flowbite) and no other icon sets.
- **Exception:** lucide v1 has no brand logos, so social and Google marks live in `components/shared/brand-icons.tsx`. This is the only place hand-written icon SVGs are allowed.
- `cn()` in `lib/utils.ts` is configured so tailwind-merge knows our type scale. **When you add a type variant to `globals.css`, add it there too**; otherwise `cn("text-title1", "text-text")` silently drops the size.
- **Images:** item photos are WebP in `public/images/items/`. Use `next/image` with `sizes`, and lazy-load everything except the hero.
- Auth is **UI only** for now: forms validate with zod and submit to a mock function in `src/lib/auth.ts` that simulates latency and errors. It gets swapped for the real API later.
- Sign-in methods: **email + password** and **Google** (button only for now).

## 4. Folder structure & code rules

```
src/
├─ app/
│  ├─ layout.tsx              # <html>, Geist font, providers, metadata
│  ├─ globals.css             # tokens, @theme, type utilities, base styles
│  ├─ not-found.tsx
│  ├─ (marketing)/
│  │  ├─ layout.tsx           # Header + Footer
│  │  └─ page.tsx             # landing page (composes sections only)
│  ├─ (onboarding)/
│  │  ├─ layout.tsx           # focused full-screen layout: slim top bar, no marketing header/footer
│  │  └─ signup/page.tsx      # renders <OnboardingFlow />
│  └─ (auth)/
│     ├─ layout.tsx           # split layout: form left, dark brand panel right (stacked on mobile)
│     ├─ login/page.tsx
│     ├─ forgot-password/page.tsx
│     └─ reset-password/page.tsx
├─ components/
│  ├─ ui/                     # shadcn-generated primitives (restyled to tokens)
│  ├─ layout/                 # Header, Footer, Container, Section, Logo, ThemeToggle
│  ├─ shared/                 # ItemCard, UserAvatar, SectionHeading, ChainRing, Reveal,
│  │                          # brand-icons, ResponsiveSheet, EmptyState, ErrorState, Skeletons
│  ├─ auth/                   # PasswordInput, GoogleButton, AuthHeader, LoginForm
│  └─ onboarding/             # OnboardingFlow (state + bottom bar), OptionCard, steps/*
├─ sections/
│  └─ home/                   # one file per landing section (HeroSection.tsx …)
├─ providers/                 # ThemeProvider, MotionConfig, Toaster
├─ hooks/                     # use-media-query.ts …
├─ lib/
│  ├─ utils.ts                # cn()
│  ├─ auth.ts                 # mock auth functions
│  ├─ motion.ts               # shared easing, durations, variants
│  ├─ onboarding.ts           # onboarding types, step list, buildDemoChain()
│  └─ validations/auth.ts     # zod schemas
└─ constant/
   ├─ site.ts                 # name, tagline, URLs, contact
   ├─ navigation.ts           # header/footer links
   ├─ home-content.ts         # all landing copy
   ├─ onboarding-content.ts   # all onboarding copy
   └─ mock-items.ts           # sample listings and users for previews
public/
└─ images/                    # items/ (WebP), avatars/, brand/ (local images only)
```

### Code rules
1. **Server Components by default.** Add `"use client"` only to the small interactive leaf (a form, toggle or animated block), never to a whole section or page.
2. **Naming:** components use `PascalCase.tsx` with one component per file. Hooks and lib files use `kebab-case.ts`. shadcn files keep their generated lowercase names.
3. **Exports:** named exports everywhere, except Next's `page`, `layout` and `not-found` files, which use default exports.
4. **Styling:** only Tailwind token classes and type utilities from §2. Use `cn()` to merge classes and `cva` for variants. No inline `style` except for dynamic values. No arbitrary hex values.
5. **Layout:** wrap every landing section in `<Section>` with `<Container>` inside. Never repeat gutter classes by hand.
   - `<Section tone="default" | "surface" | "dark">` sets the background band.
   - `dark` adds the `dark` class, so everything inside uses dark tokens automatically.
6. **Hydration:** client components must render the same markup on the server and on the first client render. Browser-only values (reduced motion, theme, window size) are applied only after mount, using the `useSyncExternalStore` "hydrated" pattern in `ChainRing` and `ThemeToggle`.
7. **Copy** lives in `src/constant/*`, not inside JSX, so Bangla can be added later.
8. **Images:** always `next/image` with `alt` and `sizes`. Store them locally in `public/images`, with no hotlinked URLs.
9. **Icons:** lucide components only. Inline `<svg>` is allowed only for custom illustrations, such as the chain ring or the hub map.
10. **Accessibility:**
    - one `<h1>` per page, plus semantic `header`, `main`, `section` and `footer` elements
    - visible focus rings (`--brand`) and a label on every input
    - tabs and filters use the correct ARIA roles
    - meet WCAG AA contrast in both themes
11. **Responsive:** build mobile-first and check at 375, 768, 1024 and 1440px. No horizontal scroll.
12. **Done means:** `npm run lint` and `npm run build` pass, light and dark themes are both checked, and reduced motion is checked.

## 4b. SEO & browser behaviour
- **Site URL:** `NEXT_PUBLIC_SITE_URL` (fallback `https://exchange-bd.com`). It is used by `metadataBase`, the sitemap, robots and JSON-LD. **Set it to the real domain before launch.**
- **Metadata files (App Router conventions in `src/app/`):**
  - `sitemap.ts`: every real, public route (`/`, `/signup`, `/login`). Add new pages here when they ship; never list routes that 404.
  - `robots.ts`: allow all and point to the sitemap.
  - `manifest.ts`: name, short name, theme colours and icons.
  - `icon.svg` + `favicon.ico` + `apple-icon.png`: the LogoMark (ink square, ring, one green node).
  - `opengraph-image.tsx`: a 1200×630 generated share image in the blueprint style (logo, AI-match chip, the headline, hatched edges).
- **Page metadata:**
  - The root sets the title template, description, keywords, Open Graph and Twitter (`summary_large_image`).
  - **Each page** sets its own `title`, `description` and `alternates.canonical`, using `pageMetadata()` from `lib/seo.ts` for every page except home. Next merges `openGraph` and `twitter` shallowly, so a partial override drops the share image. Never put a canonical in the root layout.
- **Structured data (JSON-LD):** `Organization` + `WebSite` on `/` and `FAQPage` in the FAQ section, always built from the same copy the user sees.
- **Tab-away nudge:** when the user switches to another tab, the document title becomes "Come back, your chain is waiting · exchange-bd". The previous title is restored when they return. Copy lives in `constant/site.ts` (`tabAwayTitle`). No emoji, no favicon swapping, no sound.

## 5. Page & section specs

### Global content rules
- **No fake social proof:** no user counts, star ratings, brand logo walls or testimonials until they are real. Trust comes from explaining *how* safety works. Popularity is used only to **sort** items; never show counts.
- All primary CTAs ("Start exchanging") link to **`/signup`**. The secondary CTA ("See how it works") scrolls to `#how-it-works`.
- Item imagery uses local product photos (WebP), never emoji.

### Landing page (`/`): section order
The story runs: claim (hero) → proof (marketplace) → why (problem) → how (how it works, chains) → what happens after a match (1:1 chat) → safety (trust) → objections (FAQ) → ask (final CTA). Keep new sections inside this arc, and keep the header nav in page order.
The page background is `background` (#F5F5F5). Sections are separated by whitespace. There are two dark moments: Trust and the Final CTA panel.

| # | Section | File | Spec |
|---|---|---|---|
| 1 | **Header** | `layout/Header.tsx` | Sticky, background-matching (`bg-background/80` with blur); a hairline bottom border appears after scrolling. Left: Logo. Centre (desktop, `subhead-strong`, `text-secondary`, no hover change), in page order: Marketplace · How it works · Community · Trust · FAQ. Right: "Log in" (ghost, small) and "Sign up" (primary, small). Mobile: Logo plus a menu button that opens a full-width top panel (fade + slide down) with the links, the theme switch and both CTAs. |
| 2 | **Hero** | `home/HeroSection.tsx` | Editorial and left-aligned. A bordered pill label with a `BrainCog` icon: "AI-matched exchange chains". **Huge `hero` heading** on two lines: "Trade what you have." / "Get what you need." (the second line in `text-secondary`). Below it, a two-column row on desktop: description (max ~440px) on the left, CTAs on the right (primary "Start exchanging →" and secondary "See how it works"). A staggered entrance (label, heading, paragraph, CTAs). Then the animated **3-person chain visual** (circuit-diagram style, see "Chain visual"), followed by a caption row: "3-person chain · Dhaka · Chattogram · Sylhet" on the left and "No money involved" on the right. |
| 3 | **Marketplace gallery** | `home/MarketplacePreview.tsx` | `id="marketplace"`. **The visual centrepiece.** Heading plus a row of **tabs** (Featured · Popular · Recent) with a sliding underline. **Category pills** below (All · Electronics · Books · Sports · Music · Home), scrolling horizontally on mobile; the active pill is ink-filled. A grid of **preview cards**: 1 column under 640px, 2 from `sm`, 3 from `lg`, showing 6 items. Grid changes animate (fade and layout). Featured items show a small "Featured" label. Empty state when a filter has no items. CTA: "Browse all items" (secondary) → `/signup`. |
| 4 | **The problem** | `home/ProblemSection.tsx` | "Direct swaps rarely match." Two bordered cards side by side: a failed 1-to-1 swap and a working 3-person chain. |
| 5 | **How it works** | `home/HowItWorksSection.tsx` | `id="how-it-works"`. Three editorial columns, each with a thin top border, a small `label` number ("01"), a `title2` heading and a body line. A vertical list on mobile. |
| 6 | **Chains scale** | `home/ChainSection.tsx` | `id="chains"`. A **5-person chain** in the chain visual. Desktop: the visual (wider column, ~1.35fr) stays sticky while steps scroll beside it. Each step has a `body-strong` label ("Hand-off 1 of 5") and a `headline` sentence. Mobile: a stepper with previous/next buttons, with a `subhead-strong` label and a `title2` sentence. Ends with "Everyone gave one thing. Everyone got what they wanted." |
| 7 | **Community / connection chat** | `home/CommunitySection.tsx` + `home/ChainChat.tsx` | `id="community"`. "Talk it through, one to one." **Chats are 1:1 and open only after AI connects two people** (a giver and their receiver in a chain), never group chats. Layout: heading on the left with the three points (Private 1:1 chat · Local hubs · Courier hand-offs) on the right, then a **full-width chat preview** in a `BlueprintCanvas`. The preview is a double-ring app window with two panes. **Left pane (≥`lg`):** a "Connections" list of 1:1 chats, each with an avatar, name, item thumbnail and last-message preview; Puspita is active, and Hossain shows an unread dot. **Right pane:** a header (Puspita's avatar, name, "Connected by AI · receives your camera", "AI match" chip), a context strip ("You give Mirrorless camera → Puspita"), the messages and a decorative composer. The script is Manik (you, ink bubbles on the right) ↔ Puspita (bordered bubbles on the left): AI system message "Connected by AI", condition questions, an inline item card, an agreed hub meet-up, a hand-off card with both ✓, and a success system message. Messages reveal one by one when scrolled into view, once; reduced motion shows all. Copy lives in `home-content.ts` (`community.chat`). |
| 8 | **Trust & safety** | `home/TrustSection.tsx` | `id="trust"`. **Dark section** (`tone="dark"`). Four rows with hairline dividers (Verified profiles · Trust score · Chains lock together · Help when it goes wrong), plus a trust-score card mock. |
| 9 | **FAQ** | `home/FaqSection.tsx` | `id="faq"`. Answers the doubts people have just before signing up: cost, how AI matching works, declining a match, failed hand-offs, timing, meeting vs courier, delivery cost, what can't be listed, and coverage. Desktop: two columns. Left (sticky): the heading, one line and a "Still have a question?" `TechChip`-style mailto link. Right: a Radix accordion (single, collapsible, first item open). Each item is a bordered `surface` card with a mono `micro` "Q-01" label, a `title3` question and a +/− icon in a small bordered square; the open item gets an ink border. Answers are `body` in `text-secondary`. The section includes `FAQPage` JSON-LD built from the same copy. **Answers describe policy, so the business must review them before launch.** |
| 10 | **Final CTA** | `home/FinalCTA.tsx` | A large `surface-dark` panel (radius 24) inside the container: a `display` heading "Your next exchange is already out there." and a light primary button (the panel uses the dark tokens) → `/signup`. |
| 11 | **Footer** | `layout/Footer.tsx` | A subtle top border and small type. Logo, tagline and contact email. Link columns: Product · Company · Support · Legal. Bottom row: © exchange-bd, social icons and the theme switch. |

### Sign-up onboarding (`/signup`)
Sign-up is **not one form**. It is a guided, Airbnb-style flow that lets people try the product first: they describe an item, say what they want, watch a demo chain form around them, and only then create an account. Every "Sign up" and "Start exchanging" CTA leads here.

**Layout `(onboarding)/layout.tsx`:**
- Full screen, with no marketing header or footer.
- **Top bar:** Logo on the left. On the right, "Questions?" (mailto) and an "Exit" button (secondary, small) that goes home.
- **Content:** centred, one question per screen, max width ~640px. Intro screens use a two-column layout on desktop (text left, visual right).
- **Fixed bottom bar:** a **3-segment progress bar**, one segment per phase, each filling as its steps complete (animated width). Below it, "Back" (underlined text button) on the left and the primary action on the right ("Get started", "Next", "Create account"). The primary action is disabled until the step is valid.
- **Step transitions:** direction-aware fade and slide (forward = from the right), 300ms, smooth easing. On each step change, focus moves to the step heading and the page scrolls to the top.

**Steps:**

| # | Step | Content | Valid when |
|---|---|---|---|
| 0 | **Roadmap** | Left: `display` "It's easy to start exchanging". Right: 3 numbered rows separated by dividers (1 Tell us what you have · 2 Tell us what you want · 3 Meet your chain), each with a title, one line and an item photo. CTA "Get started". | always |
| 1 | **Phase 1 intro** | "Step 1", `display` "Tell us what you have", one line, a large item photo. | always |
| 2 | **Category** | "Which of these best describes your item?" Option cards (lucide icon + label) in a 2/3-column grid. Selected card: ink border + ring and a `surface-muted` fill. | a category is chosen |
| 3 | **Photo & details** | Photo: an upload drop zone (dashed border; image files ≤10 MB; local preview only) **or** one of the sample photos. A title input. Condition as a segmented control (New · Like new · Good · Fair). | photo + title (≥3 characters) + condition |
| 4 | **Phase 2 intro** | "Step 2", `display` "Tell us what you want". | always |
| 5 | **Want** | "What would you like in return?" Category option cards, plus an optional "Anything specific?" input with suggestion chips. | a category is chosen |
| 6 | **Hand-off area** | "Where can you hand off?" Hub option rows (Dhaka, Chattogram, Sylhet, Khulna, Rajshahi) and a "Courier is fine for long distance" switch. | a hub is chosen |
| 7 | **Phase 3 intro** | "Step 3", `display` "Meet your chain". | always |
| 8 | **Matching** | Their item photo with an "AI" badge, the title "Our AI is finding your chain", and three status lines that tick off in sequence ("Scanning listings for people who want your …", "Finding someone with …", "Closing the loop"). Auto-advances after about 3s. No numbers. | auto |
| 9 | **Your chain** | `display` "Our AI found a chain for you". Left: `ChainRing` with **You** (their photo and title) plus two sample members. Right: the three hand-offs as rows. Note: "Preview built from sample listings. Create an account to see real matches." | always |
| 10 | **Create account** | "Create your account to lock in this chain." A summary chip (their item ↔ their want). "Continue with Google", then an "or" divider, then full name, email, password (with a strength checklist) and a terms checkbox. CTA "Create account" (mock submit; spinner; form-level error message). | form valid |
| 11 | **Success** | A success-coloured check, `display` "Welcome, {first name}.", one line, "Back to home". No bottom bar. | n/a |

**Demo chain logic (`buildDemoChain`)** is deterministic and uses only sample data:
- You give your item to member A.
- A gives an item from a different category to member B.
- B gives you a sample item from your wanted category.

**Rules:**
- All copy lives in `constant/onboarding-content.ts`.
- State lives in `OnboardingFlow` (client) and is lost on reload. That's acceptable for the demo.
- Uploaded photos use `URL.createObjectURL` and are revoked on change or unmount. Nothing is uploaded.
- No hover or shadow effects. Keyboard support everywhere: option cards are radio groups, the switch uses the `switch` role.

### Auth pages
**Layout `(auth)/layout.tsx`:**
- **Desktop:** form column on the left (max-w 400, vertically centred), with a top bar (Logo left, "Back to home" secondary small right). On the right, a **dark `BlueprintCanvas` panel** (`dark` class, inset 12px, full height) holding an "✦ AI match" `TechChip`, a `headline` line, one sentence and the autoplaying `ChainRing` (hero ring).
- **Mobile:** form only, with the top bar and 20px gutters.

| Page | Fields & behaviour |
|---|---|
| `/login` | `display` "Welcome back" plus one line. "Continue with Google" (secondary, Google mark; toast "coming soon"), then an "or" divider. Email, Password (show/hide toggle, with a "Forgot password?" link in `brand` on the label row), "Keep me logged in" checkbox. Primary "Log in" (full width, spinner while submitting). Footer: "New here? Create an account" → `/signup`. On success: toast "Welcome back" and go to `/`. **Mock cases** (`lib/auth.ts logIn`): `unknown@example.com` → "We couldn't find an account with that email."; password `wrongpass1` → "That email and password don't match." Anything else valid succeeds. |
| `/forgot-password` | Email field and "Send reset link". The success state replaces the form with a `success-soft` confirmation and a "Back to log in" link. |
| `/reset-password` | New password and Confirm password, then "Update password". On success, show a toast and redirect to `/login`. |

**Form behaviour (all pages):**
- Validate on blur, then on change, with inline error text in `danger` and `caption` size.
- While submitting, the button shows a spinner and is disabled. **No full-page spinners.**
- Mock errors from `lib/auth.ts`, such as "Email already in use" or "Wrong email or password", appear as a form-level message above the button.
- Autofocus the first field, and use correct `autocomplete` attributes.

### Build order
1. Tokens, type utilities and fonts in `globals.css` / `layout.tsx`, plus the providers
2. Primitives: Button, Input, Container, Section, SectionHeading, ItemCard, UserAvatar, Logo
3. Header and Footer
4. Landing sections 2 to 10, one at a time
5. Sign-up onboarding flow (`/signup`)
6. Auth layout and the remaining auth pages (`/login`, `/forgot-password`, `/reset-password`)
7. QA pass: lint, build, both themes, 375/768/1024/1440px, reduced motion
