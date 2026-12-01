import { z } from "zod";

/** Mirrors API_WEBSITE.md §4 limits. Messages are keys, translated by `FieldError` (MASTER.md §4d). */
export const bondRequestFormSchema = z.object({
  offer: z.string().trim().min(1, "requests.validation.offerRequired").max(500, "requests.validation.max500"),
  want: z.string().trim().min(1, "requests.validation.wantRequired").max(500, "requests.validation.max500"),
  description: z.string().trim().max(1000, "requests.validation.max1000"),
  radius: z.number().min(5).max(500),
});

export type BondRequestFormValues = z.infer<typeof bondRequestFormSchema>;

export const bondLinkNameSchema = z.string().trim().min(1, "requests.validation.nameRequired").max(100, "requests.validation.max100");
