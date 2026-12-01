import { z } from "zod";

export const passwordRules = [
  (v: string) => v.length >= 8,
  (v: string) => /[a-zA-Z]/.test(v),
  (v: string) => /\d/.test(v),
] as const;

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  email: z.email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[a-zA-Z]/, "Add at least one letter")
    .regex(/\d/, "Add at least one number"),
  terms: z.literal(true, { error: "Please accept the terms to continue" }),
});

export type SignupValues = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});

export type LoginValues = z.infer<typeof loginSchema>;
