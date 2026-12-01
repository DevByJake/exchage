import { z } from "zod";

import { marketplaceItems } from "@/constant/mock-items";
import { CONDITIONS, isWantSuggestion, type Condition, type OnboardingDraft } from "./onboarding";

/**
 * Onboarding progress in sessionStorage (MASTER.md §5 onboarding rules):
 * per tab, survives reloads, gone when the tab closes. Never stores a password.
 * Only keys and the user's own input are stored (no translated text), so a draft
 * saved in one language restores correctly in another (MASTER.md §4d).
 */

const STORAGE_KEY = "eb_onboarding_v1";

const categorySchema = z.enum(["electronics", "books", "sports", "music", "home"]);

/** Only our own sample photos can be restored (uploaded photos are never saved). */
const samplePhotoSources = new Set(marketplaceItems.map((i) => i.image));

const progressSchema = z.object({
  index: z.number().int().min(0),
  draft: z.object({
    category: categorySchema.nullable(),
    photo: z
      .object({ src: z.string().refine((src) => samplePhotoSources.has(src)), uploaded: z.literal(false) })
      .nullable()
      .catch(null), // an unknown photo just means "pick a photo again", not "discard everything"
    title: z.string().max(200),
    condition: z.enum(CONDITIONS as [Condition, ...Condition[]]).nullable(),
    wantCategory: categorySchema.nullable(),
    wantText: z.string().max(200),
    wantSuggestion: z.string().refine(isWantSuggestion).nullable().default(null).catch(null),
    hub: z.string().nullable(),
    courier: z.boolean(),
  }),
  account: z.object({ name: z.string(), email: z.string() }).nullable(),
});

export type OnboardingProgress = {
  index: number;
  draft: OnboardingDraft;
  account: { name: string; email: string } | null;
};

/** Returns saved progress, or null if there is none or it's invalid (invalid data is discarded). */
export function loadOnboardingProgress(): OnboardingProgress | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = progressSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked (private mode, disabled) or bad JSON: start fresh.
  }
  return null;
}

/** Saves progress. Uploaded photos are object URLs that die with the page, so they're dropped. */
export function saveOnboardingProgress(progress: OnboardingProgress) {
  const draft = progress.draft.photo?.uploaded ? { ...progress.draft, photo: null } : progress.draft;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...progress, draft }));
  } catch {
    // Quota exceeded or storage blocked: progress just won't survive a reload.
  }
}

export function clearOnboardingProgress() {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
