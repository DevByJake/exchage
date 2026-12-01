// Shared motion values (MASTER.md §2 Motion).
export const ease = {
  standard: [0.2, 0.8, 0.2, 1],
  smooth: [0.16, 1, 0.3, 1],
} as const;

export const duration = {
  fast: 0.18,
  base: 0.24,
  slow: 0.3,
  reveal: 0.6,
} as const;

/** Stagger between hero entrance elements. */
export const stagger = 0.12;

/** Fade + 24px rise, used for entrances and scroll reveals. */
export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
} as const;
