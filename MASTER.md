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
- Three languages: **English (default), Spanish, Bangla** (§4d). Every user-facing string comes from `src/messages/<locale>/*.json`.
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
- **Bolted cards (`bolts`):** every card surface (content cards, list containers, form panels, the item-card info panel, chain-ring nodes, the account menu) carries **four corner "bolt" dots**, the same mark as the `TechChip` corners, so the whole UI reads as one engineered blueprint. Use the `bolts` utility (3px `text` dots inset 10px) on any `rounded-card` surface, or `bolts-sm` (inset 6px) on tight cards (`p-2`/`p-3`) and `divide-y` lists. The dots are drawn in `::after` above the content, so they stay visible on cover photos; the element must be positioned (`relative`/`absolute`). Not on skeletons, dashed drop zones, photo thumbnails or chat bubbles.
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
| `@reduxjs/toolkit` + `react-redux` | Client state (auth session) and **RTK Query** for every client-side API call (§4c) |
| `socket.io-client` | Real-time chat, typing, presence and notifications (§4c Real-time) |
| `sanitize-html` | Server-side sanitising of admin HTML (about, terms, privacy, partners) |
| `next-intl` | i18n: locale routing, message files, ICU plurals, locale-aware formatting (§4d) |

### Rules
- Don't add a new dependency without adding it to this table first.
- No other UI kits (MUI, Chakra, DaisyUI, Flowbite) and no other icon sets.
- **Exception:** lucide v1 has no brand logos, so social and Google marks live in `components/shared/brand-icons.tsx`. This is the only place hand-written icon SVGs are allowed.
- `cn()` in `lib/utils.ts` is configured so tailwind-merge knows our type scale. **When you add a type variant to `globals.css`, add it there too**; otherwise `cn("text-title1", "text-text")` silently drops the size.
- **Images:** item photos are WebP in `public/images/items/`. Use `next/image` with `sizes`, and lazy-load everything except the hero.
- Auth uses the **real backend API** (§4c). Sign-in methods: **email + password**. Google is a button only, showing a "coming soon" toast until a Google client ID is configured.

## 4. Folder structure & code rules

```
src/
├─ app/
│  ├─ layout.tsx              # pass-through (imports globals.css)
│  ├─ not-found.tsx           # bare 404 for paths outside any locale
│  ├─ globals.css             # tokens, @theme, type utilities, base styles
│  ├─ sitemap.ts · robots.ts · manifest.ts · opengraph-image.tsx · icons
│  ├─ api/auth/               # BFF route handlers that own the refresh-token cookie (§4c)
│  │  └─ login · verify-email · reset-password · refresh · logout · change-password /route.ts
│  └─ [locale]/               # every page lives under the locale segment (§4d)
│     ├─ layout.tsx           # <html lang>, fonts, NextIntlClientProvider, providers, metadata
│     ├─ not-found.tsx · [...rest]/page.tsx   # localized 404
│     ├─ (marketing)/         # Header + Footer; landing, about, partners, contact, terms, privacy
│     ├─ (onboarding)/        # focused layout; signup/page.tsx renders <OnboardingFlow />
│     ├─ (auth)/              # split layout; login, verify-email, forgot-password
│     └─ (app)/               # signed-in app shell (§5c): dashboard, requests, bonds, messages…
├─ proxy.ts                   # Next 16 proxy: auth redirects, then next-intl locale routing
├─ i18n/                      # routing.ts (locales, localizePath), navigation.ts (Link, useRouter…),
│                             # request.ts, messages.ts (namespaces), global.d.ts (typed keys)
├─ messages/<locale>/<namespace>.json   # all UI text (en is the source of truth)
├─ components/
│  ├─ ui/                     # shadcn-generated primitives (restyled to tokens)
│  ├─ layout/                 # Header, Footer, Container, Section, Logo, ThemeToggle, LanguageSwitcher
│  ├─ shared/                 # ItemCard, UserAvatar, SectionHeading, ChainRing, Reveal,
│  │                          # brand-icons, ResponsiveSheet, EmptyState, ErrorState, Skeletons
│  ├─ auth/                   # PasswordInput, GoogleButton, OtpInput, LoginForm, VerifyEmailForm,
│  │                          # ForgotPasswordFlow, UserMenu, HeaderAuthActions
│  └─ onboarding/             # OnboardingFlow (state + bottom bar), OptionCard, steps/*
├─ sections/
│  └─ home/                   # one file per landing section (HeroSection.tsx …)
├─ providers/                 # ThemeProvider, MotionConfig, Toaster, StoreProvider
├─ store/                     # Redux store + RTK Query (§4c)
│  ├─ store.ts · hooks.ts     # makeStore(), typed hooks
│  ├─ api/                    # base-api.ts (createApi), base-query.ts (auth + re-auth), api-types.ts
│  └─ features/<feature>/     # <feature>-api.ts (injectEndpoints), <feature>-slice.ts, <feature>-types.ts
├─ hooks/                     # use-media-query.ts …
├─ lib/
│  ├─ utils.ts                # cn()
│  ├─ api-error.ts            # normalise RTK Query errors → message / field errors
│  ├─ server/                 # server-only helpers: env, backend fetch, session cookie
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
7. **Copy** lives in `src/messages/<locale>/<namespace>.json` (§4d), never inside JSX or `src/constant/`. `src/constant/` holds only non-text config (hrefs, icons, ids, images).
8. **Images:** always `next/image` with `alt` and `sizes`. Store them locally in `public/images`, with no hotlinked URLs.
9. **Icons:** lucide components only. Inline `<svg>` is allowed only for custom illustrations, such as the chain ring or the hub map.
10. **Accessibility:**
    - one `<h1>` per page, plus semantic `header`, `main`, `section` and `footer` elements
    - visible focus rings (`--brand`) and a label on every input
    - tabs and filters use the correct ARIA roles
    - meet WCAG AA contrast in both themes
11. **Responsive:** build mobile-first and check at 375, 768, 1024 and 1440px. No horizontal scroll.
12. **Done means:** `npm run lint` and `npm run build` pass, light and dark themes are both checked, and reduced motion is checked.

## 4c. Data layer & API
Backend: the Banky Bondy API (`API_WEBSITE.md`). Base URL from **`BACKEND_API_URL`** (server env, never exposed to the client).
- **Client calls go through a same-origin rewrite:** `/backend/:path*` → `BACKEND_API_URL/:path*` (`next.config.ts`). There's no CORS dependency, and the backend URL stays out of the bundle.
- **Tokens:**
  - The **refresh token lives only in an httpOnly cookie** (`eb_session`, `SameSite=Lax`, `Secure` in production, path `/`). It's set and cleared by our BFF route handlers in `app/api/auth/*`, which call the backend server-side and return **only the access token** to the browser.
  - The **access token lives only in Redux memory**. It's never in localStorage.
  - On load, `SessionBootstrap` calls `/api/auth/refresh` once to restore the session.
- **RTK Query:**
  - One `createApi` (`store/api/base-api.ts`) with **empty endpoints**. Each feature adds its own with **`injectEndpoints`** in `store/features/<feature>/<feature>-api.ts`, so endpoint code is split per feature and only loads where it's used.
  - Responses are unwrapped from the `{ success, message, data }` envelope with `transformResponse`.
  - **Tags:** every list/detail query `providesTags`, and every mutation `invalidatesTags`. Don't refetch by hand.
- **Re-auth:**
  - `baseQueryWithReauth` adds `Authorization: Bearer`.
  - On a **401** it refreshes **once, single-flight** (concurrent 401s share one refresh), then retries. If the refresh fails, it ends the session.
- **Errors:**
  - Always use `getApiErrorMessage(error)` (`lib/api-error.ts`), which handles network, timeout, 429 (`Retry-After`) and 503 errors.
  - Use `getApiFieldErrors(error)` to map zod `issues` onto form fields.
  - Never show raw backend text such as `stack`; the BFF strips it.
- **Polling** (e.g. bond-request matches): use RTK Query `pollingInterval` only while the status is `queued`/`processing`, then set it to `0`. Polling stops automatically on unmount.
- **SEO:** public, crawlable content (e.g. the FAQ from `/manage/get-faq`) is fetched **server-side** in a Server Component with `next: { revalidate }` (ISR) and a local fallback. Never fetch it client-side.
- **Guest-only pages** (`/login`, `/signup`, `/forgot-password`, `/verify-email`) redirect to `/dashboard` in `proxy.ts` when the session cookie exists. **App pages** (§5c) redirect guests to `/login?next=…`.
- **Feature slices** (`store/features/`): `auth`, `user`, `bond-request`, `bond-link`, `rating`, `bond` (saved pairs), `chat` (conversations, messages, groups, uploads), `notification`, `support` (feedback, report, contact). Every API endpoint in `API_WEBSITE.md` has exactly one typed endpoint here.
- **Lists:** paginated lists use `?page=` in the URL (shareable, back-button friendly). Chat history and notifications use RTK Query **infinite queries** ("Load older" / "Load more").
- **Uploads:** multipart via `FormData` (files + a `data` JSON string). Validate type and size (≤ 50 MB, plus our own tighter limits per field) before uploading.
- **Token-issuing calls** (`change-password`) go through the BFF like login, so the refresh token stays in the cookie.

### Real-time (Socket.IO)
- `SocketProvider` (inside the signed-in app shell **and** on marketing pages when signed in) connects **directly** to `NEXT_PUBLIC_SOCKET_URL` (Next rewrites can't proxy websockets) with `auth: { token: accessToken }` and `transports: ["websocket"]`.
- It reconnects when the access token changes, and **disconnects and removes all listeners** on logout or unmount.
- Socket events update the RTK Query cache (`updateQueryData`) instead of keeping a second copy of the data:
  - `notification` → prepend + bump the unseen count + toast
  - `conversation` → upsert the chat-list row
  - `message-<id>` → append to the open conversation
  - `messages-seen`, `message-deleted`, `typing`, `user-status`
- `typing` is throttled (once per 2s). `seen` is emitted when a conversation is opened and when new messages arrive while it's open.

## 5c. Signed-in app
**Route group `(app)`**, all `noindex`, protected in `proxy.ts`: no session cookie → redirect to `/login?next=<path>`.

**App shell:**
- **Desktop (≥ `lg`):** a left sidebar with Logo, nav, and the user card plus Log out at the bottom.
- **Mobile:** a top bar (Logo, bell, menu); the menu opens the same nav as a full-width top panel.
- **Nav items, in order:**
  1. Dashboard
  2. Requests
  3. Bond links
  4. Messages (unread badge)
  5. Notifications (unseen badge)
  6. Saved
  7. Profile
  8. Settings
- The active item is ink-filled; badges are small `brand` pills.
- **Page structure:** `PageHeader` (mono eyebrow, `title1` heading, one line, actions on the right) → content.
- **Every data view** has loading skeletons, an error state with Retry, and an empty state (icon, title, hint, primary action).

| Route | Content |
|---|---|
| `/dashboard` | Greeting. Summary tiles (open requests, active bond links, unread messages, unseen notifications), each linking to its page. Recent requests. Active bond links. Banners from `/banner/get-all-banner` if any. |
| `/requests` | Status tabs (Open · Linked · Expired), a list of request cards (offer → want, radius, expiry, paused badge), pagination, "New request". |
| `/requests/new` | Form: offer, want, description, location (hub select **or** "Use my location" via the Geolocation API), radius slider (5–500 km). Content-check errors are shown inline. |
| `/requests/[id]` | Detail with actions: Edit (inline form), Pause/Resume, Renew, Delete (confirm). **Matches:** polls while `queued`/`processing`; each cycle is drawn as a mini chain (members, offer → want, distance, match score) with "Create bond link" (name the link → `POST /bond-link/create` → go to the link). |
| `/bonds` | Status tabs (Ongoing · Completed · Canceled), search by name, a list of bond-link cards (participants, completion count), pagination. |
| `/bonds/[id]` | Participants and their requests in chain order. "Mark as complete" (shows "x of y done"), "Cancel" (reason, confirm), "Open chat". When completed and `canRate`, a 1–5 star rating per partner not yet in `myRatings`. |
| `/messages` | Two panes (list + conversation; one pane at a time on mobile, using `?c=<conversationId>`). The list has search, type filter (All · Direct · Bond links · Groups), unread counts, last message and online dots. The conversation has a header (name, online/typing, group info), messages (load older, own bubbles on the right in ink, deleted placeholders, attachments, seen ticks) and a composer (text, attach images/PDF, send). Direct chats open from a profile with `?user=<profileId>`. "New group" dialog; group info (rename, photo, add/remove members). Canceled bond-link chats are read-only. |
| `/notifications` | Type filter, list (title, message, time, unseen dot) linking via `redirectId`, "Mark all as seen", delete per item, load more. |
| `/profile` | Edit profile (photo, cover, name, phone, gender, date of birth, address, bio; email read-only). Ratings received (summary, distribution, list). |
| `/users/[id]` | Public profile (cover, photo, name, bio, area, member since, rating, completed bonds), "Message" and "Report" (dialog: incident type + note), and their ratings. |
| `/saved` | Saved want/offer pairs (§7): add (offer, want, tag), edit inline, delete; search. |
| `/settings` | Change password (via BFF; replaces the session), Feedback form, Delete account (password confirm → logout → home). |

### Navbar by auth state
- **Guest:** the marketing header (§5 #1) with Log in / Sign up. App routes redirect to login.
- **Signed in, marketing pages:** the same marketing nav, but the right side shows a "Dashboard" button, the notification bell (live count) and the avatar menu (Dashboard, Requests, Bond links, Messages, Saved, Profile, Settings, Log out); the mobile menu shows the same links as a grid. Hero/CTA "Start exchanging" buttons go to `/requests/new` instead of `/signup`.
- **Signed in, app routes:** the app shell (above).
- Guest-only pages (`/login`, `/signup`, `/forgot-password`, `/verify-email`) redirect signed-in users to `/dashboard`.

### Public content pages
`/about`, `/terms`, `/privacy`, `/partners` (from `/manage/get-*`, ISR 1h) are rendered in the marketing layout. Admin HTML is **sanitised server-side** with `sanitize-html` (allow-list), with a friendly empty state when the admin hasn't written it yet. `/contact` shows the contact details from `/manage/get-contact-us` plus a form posting to `/contact-us` (5/hour). Footer links only point to pages that exist. All of these are in the sitemap.

## 4d. Internationalisation (i18n)
- **Languages:** `en` (default), `es`, `bn`. Library: **next-intl** v4.
- **URLs:** English has no prefix (`/about`); Spanish and Bangla do (`/es/about`, `/bn/about`), `localePrefix: "as-needed"`. Every page lives under `app/[locale]/`, is statically rendered per locale (`setRequestLocale`) and has `hreflang` alternates (`languageAlternates()`) plus one sitemap entry per locale.
- **Detection & persistence:** the first visit follows the browser's `Accept-Language` (fallback English); the choice is stored in the `NEXT_LOCALE` cookie (1 year), which the proxy honours on later visits. `proxy.ts` runs the auth redirects first, keeping the language, then the next-intl middleware.
- **Switching:** `LanguageSwitcher` (header, mobile menu, app sidebar, auth and onboarding bars) writes the cookie and does a client-side `router.replace` to the same page in the new locale. No full reload; query and scroll are kept.
- **Messages:** `src/messages/<locale>/<namespace>.json`, one namespace per area (`common`, `site`, `layout`, `home`, `marketplace`, `content`, `contact`, `auth`, `onboarding`, `app`, `dashboard`, `requests`, `bonds`, `notifications`, `messages`, `profile`, `saved`, `settings`). English is the source of truth and is **type-checked** (`i18n/global.d.ts`): a wrong key fails `tsc`. Spanish and Bangla must have exactly the same keys.
- **Writing messages:** ICU syntax for variables and plurals (`"{count, plural, one {# item} other {# items}}"`), never string concatenation. Arrays of copy are objects keyed by a stable id (`"steps": { "list": {…}, "match": {…} }`), and the id order lives in code/config. Rich text uses `t.rich` with tags (`"Read the <terms>terms</terms>"`). Don't translate the brand (`exchange-bd`), people's names or ids.
- **Using messages:** Server Components: `getTranslations("ns")` (async) or `useTranslations("ns")` (non-async). Client Components: `useTranslations("ns")`. Metadata: `generateMetadata` → `getTranslations({ locale, namespace })` → `pageMetadata({ title, description, path, locale })`.
- **Links & navigation:** always `Link`, `useRouter`, `usePathname`, `redirect` from `@/i18n/navigation` (they keep the locale). `useSearchParams`, `notFound` and `useParams` still come from `next/navigation`.
- **Validation:** zod schemas use message **keys** (`"auth.validation.emailInvalid"`); `FieldError` translates them, so errors switch language with the UI.
- **Errors:** `useApiErrorMessage()` gives network/timeout/rate-limit texts in the current language; backend messages are shown as written (the API receives `Accept-Language`).
- **Formatting:** `useFormat()` (dates, times, relative time, numbers, ratings, distance) uses `Intl` with `en-US` / `es-ES` / `bn-BD`, so Bangla shows Bengali digits. Never hand-format dates or numbers.
- **Bangla type:** Geist has no Bengali glyphs, so `Noto Sans Bengali` (next/font, not preloaded) is second in every font stack. On `:lang(bn)` tracking is reset to normal and line-heights are relaxed (`globals.css`), because Bengali vowel signs clip at display line-heights and negative tracking breaks conjuncts. Uppercase styles are harmless (Bengali has no case).
- **Layout:** Spanish runs ~25% longer and Bangla is taller. Buttons and chips may wrap to two lines rather than truncate key actions; nav labels stay short; check 375px in all three languages.
- **Not localized:** the brand name, user-generated content (listings, chat, names), backend-written text, the web manifest and the OG image.

## 4b. SEO & browser behaviour
- **Site URL:** `NEXT_PUBLIC_SITE_URL` (fallback `https://exchange-bd.com`). It is used by `metadataBase`, the sitemap, robots and JSON-LD. **Set it to the real domain before launch.**
- **Metadata files (App Router conventions in `src/app/`):**
  - `sitemap.ts`: every real, public route (`/`, `/signup`, `/login`, `/about`, `/partners`, `/contact`, `/terms`, `/privacy`). Add new pages here when they ship; never list routes that 404.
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
| 10 | **Create account** | "Create your account to lock in this chain." A summary chip (their item ↔ their want). "Continue with Google", then an "or" divider, then full name, email, password (with a strength checklist) and a terms checkbox. CTA "Create account" calls `POST /user/register-user` (a spinner while submitting; server field errors are mapped onto fields, e.g. email already used). | form valid |
| 11 | **Verify email** | "Check your email". A 6-digit `OtpInput` (the code was emailed and is valid for 5 minutes), "Resend code" with a 60s cooldown, and "Wrong email? Go back". CTA "Verify" calls the BFF `/api/auth/verify-email`, which logs the user in. Right after, the listing is created with `POST /bond-request/create` from the draft (offer = title and condition, want = specific want or category, location = hub coordinates, radius = 500 km with courier or 30 km without). | 6 digits |
| 12 | **Success** | A success-coloured check, `display` "Welcome, {first name}.", then the **live status**: the listing is published, and AI matching polls `GET /bond-request/matches/:id` until done, showing "N possible chains found" or "No chains yet, we'll notify you". If publishing fails (e.g. the backend's content check), show the reason with "Try again" and **"Edit listing"**, an inline editor (offering title, condition, want) that saves into the draft and publishes again. "Back to home". No bottom bar. | n/a |

**Demo chain logic (`buildDemoChain`)** is deterministic and uses only sample data:
- You give your item to member A.
- A gives an item from a different category to member B.
- B gives you a sample item from your wanted category.

**Rules:**
- All copy lives in `constant/onboarding-content.ts`.
- State lives in `OnboardingFlow` (client) and is **saved to `sessionStorage`** (`lib/onboarding-storage.ts`, key `eb_onboarding_v1`, debounced) so a reload resumes at the same step.
  - Saved: the answers, the step, and the registered name/email (**never the password**).
  - Uploaded photos (blob URLs) can't survive a reload: they're dropped, and the user is sent back to the photo step with a toast. Sample photos are kept.
  - Stored data is validated with zod on load; invalid data is discarded.
  - Cleared as soon as the email is verified (the user is then logged in and `/signup` redirects home).
- Uploaded photos use `URL.createObjectURL` and are revoked on change or unmount. The bond-request API has no image field yet, so photos are not uploaded.
- The "Matching" and "Your chain" steps are an illustrative demo built from sample data. The real matching starts after the listing is created (step 12).
- No hover or shadow effects. Keyboard support everywhere: option cards are radio groups, the switch uses the `switch` role.

### Auth pages
**Layout `(auth)/layout.tsx`:**
- **Desktop:** form column on the left (max-w 400, vertically centred), with a top bar (Logo left, "Back to home" secondary small right). On the right, a **dark `BlueprintCanvas` panel** (`dark` class, inset 12px, full height) holding an "✦ AI match" `TechChip`, a `headline` line, one sentence and the autoplaying `ChainRing` (hero ring).
- **Mobile:** form only, with the top bar and 20px gutters.

| Page | Fields & behaviour |
|---|---|
| `/login` | `display` "Welcome back" plus one line. "Continue with Google" (secondary, Google mark; toast "coming soon"), then an "or" divider. Email, then Password (show/hide toggle, with a "Forgot password?" link in `brand` on the label row). Primary "Log in" (full width, spinner while submitting) via the BFF `/api/auth/login`. Footer: "New here? Create an account" → `/signup`. On success: toast "Welcome back, {name}" and go to `?next` (relative paths only) or `/`. **Unverified account:** resend the code and go to `/verify-email?email=…`. |
| `/verify-email` | `?email=` is required (otherwise redirect to `/login`). The same `VerifyEmailForm` as onboarding step 11. On success: toast and go to `/`. `noindex`. |
| `/forgot-password` | One page, three steps. (1) Email → `POST /auth/forget-password`. (2) 6-digit code → `POST /auth/verify-reset-otp`, with resend on a 60s cooldown. (3) New password and confirm → BFF `/api/auth/reset-password`, which logs the user in. Then toast and go to `/`. Each step has "Back". `noindex`. |

**Form behaviour (all pages):**
- Validate on blur, then on change, with inline error text in `danger` and `caption` size.
- While submitting, the button shows a spinner and is disabled. **No full-page spinners.**
- Server errors appear as a form-level message above the button (`getApiErrorMessage`), and as field errors where the server names a field (`getApiFieldErrors`).
- Autofocus the first field, and use correct `autocomplete` attributes.

### Build order
1. Tokens, type utilities and fonts in `globals.css` / `layout.tsx`, plus the providers
2. Primitives: Button, Input, Container, Section, SectionHeading, ItemCard, UserAvatar, Logo
3. Header and Footer
4. Landing sections 2 to 10, one at a time
5. Sign-up onboarding flow (`/signup`)
6. Auth layout and the remaining auth pages (`/login`, `/verify-email`, `/forgot-password`)
6b. API integration (§4c): store, BFF session, auth flows, onboarding listing, header session
7. QA pass: lint, build, both themes, 375/768/1024/1440px, reduced motion
