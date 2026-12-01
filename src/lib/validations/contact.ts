import { z } from "zod";

/**
 * `POST /contact-us` limits (API_WEBSITE.md §12). Messages are keys in the
 * `contact` namespace; `FieldError` translates them (MASTER.md §4d).
 */
export const contactSchema = z.object({
  name: z.string().trim().min(1, "contact.validation.nameRequired").max(100, "contact.validation.nameTooLong"),
  email: z.email("contact.validation.emailInvalid"),
  phone: z.string().trim().max(30, "contact.validation.phoneTooLong").optional().or(z.literal("")),
  message: z.string().trim().min(10, "contact.validation.messageTooShort").max(5000, "contact.validation.messageTooLong"),
});

export type ContactValues = z.infer<typeof contactSchema>;
