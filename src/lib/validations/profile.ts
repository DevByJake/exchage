import { z } from "zod";

/** Messages are keys in `profile.validation.*`; `FieldError` translates them (MASTER.md §4d). */
export const profileSchema = z.object({
  name: z.string().trim().min(2, "profile.validation.nameRequired").max(100, "profile.validation.nameTooLong"),
  phone: z
    .string()
    .trim()
    .max(30, "profile.validation.phoneTooLong")
    .refine((v) => !v || /^\+?[0-9\s-]{6,}$/.test(v), "profile.validation.phoneInvalid"),
  gender: z.enum(["", "MALE", "FEMALE"]),
  dateOfBirth: z.string(),
  address: z.string().trim().max(200, "profile.validation.addressTooLong"),
  bio: z.string().trim().max(500, "profile.validation.bioTooLong"),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
