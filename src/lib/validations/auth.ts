import { z } from "zod";

// Messages are next-intl keys (MASTER.md §4d); `FieldError` translates them.

/** Live checklist rules (labels: `auth.password.rules.<id>`); must stay in sync with `newPassword` below. */
export const passwordRules = [
  { id: "length", test: (v: string) => v.length >= 8 },
  { id: "letter", test: (v: string) => /[a-zA-Z]/.test(v) },
  { id: "number", test: (v: string) => /\d/.test(v) },
] as const;

/** Stricter than the backend's minimum (≥ 6) on purpose. */
const newPassword = z
  .string()
  .min(8, "auth.validation.passwordMin")
  .regex(/[a-zA-Z]/, "auth.validation.passwordLetter")
  .regex(/\d/, "auth.validation.passwordNumber");

const email = z.email("auth.validation.emailInvalid");

export const signupSchema = z.object({
  name: z.string().trim().min(2, "auth.validation.nameRequired").max(100, "auth.validation.nameTooLong"),
  email,
  password: newPassword,
  terms: z.literal(true, { error: "auth.validation.termsRequired" }),
});

export type SignupValues = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "auth.validation.passwordRequired"),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const emailSchema = z.object({ email });

export type EmailValues = z.infer<typeof emailSchema>;

export const resetPasswordSchema = z
  .object({
    password: newPassword,
    confirmPassword: z.string().min(1, "auth.validation.confirmRequired"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "auth.validation.mismatch",
    path: ["confirmPassword"],
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
