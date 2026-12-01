# exchange-bd

A barter website for physical items, where users trade in matched exchange chains of 3 to 10 people. Built with Next.js 16 (App Router), React 19, Tailwind v4 and shadcn/ui.

## Always follow MASTER.md
[MASTER.md](MASTER.md) is the single source of truth for concept, design, packages, folder structure and page specs. **Read it before any UI or structural work.**
- If code and MASTER.md disagree, MASTER.md wins.
- If a change needs a new rule, token, package or section, update MASTER.md first, then the code.
- Work through MASTER.md §5 "Build order" in sequence.

## Non-negotiables (summary, details in MASTER.md)
- **Style:** minimal, editorial, motion-first. Neutral palette; the blue `brand` colour is only for links, focus and active indicators.
- **Colours:** only theme tokens (`bg-primary`, `text-text-secondary`, `bg-surface`, `border-border` …). No hex values and no Tailwind palette colours (`indigo-*`, `gray-*`, `white`, `black`).
- **Type:** Geist, using the type utilities (`text-hero`, `text-display`, `text-title2`, `text-body` …), not raw size/weight combos. Headings are bold (700); card titles, buttons and nav are semibold (600).
- **Cards:** the photo covers the whole card (4:5); a solid `surface` info panel is inset at the bottom; 1px `border`, radius 16.
- **No hover effects and no shadows anywhere.** Only keyboard focus rings and press feedback (`active:scale-[0.98]`) remain; nothing is hidden until hover.
- **No** gradients, emoji in the UI, fake stats or logo walls, or circular avatars.
- **Icons:** lucide only.
- **Animation:** Motion only, 180–300ms, standard/smooth easing, and respect reduced motion.
- **Components:** Server Components by default; `"use client"` only on interactive leaves.
- **Content:** copy goes in `src/constant/`, images in `public/images/` via `next/image`.
- **Imports:** use the `@/` alias.
- **Exports:** named exports, except Next `page`, `layout` and `not-found` files.

## Commands
```bash
npm run dev     # dev server at http://localhost:3000
npm run lint    # ESLint
npm run build   # production build
```
Add shadcn components with `npx shadcn@latest add <name>`, then restyle them to the MASTER.md tokens.

## Definition of done
`npm run lint` and `npm run build` pass. The change is checked in light and dark themes, at 375, 768, 1024 and 1440px, and with reduced motion.
