import { z } from "zod";

export const contactPreferenceSchema = z.enum(["email", "phone"]);

const optionalTrimmedString = (maximum: number) =>
  z
    .string()
    .trim()
    .max(maximum)
    .transform((value) => value || undefined)
    .optional();

export const leadContactSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Укажите имя — минимум 2 символа.")
      .max(120),
    email: z.email("Укажите корректный email."),
    phone: optionalTrimmedString(40),
    contactPreference: contactPreferenceSchema,
    comment: optionalTrimmedString(1_000),
    consent: z.literal(true, {
      error: "Подтвердите согласие на обработку данных.",
    }),
    consentedAt: z.iso.datetime(),
  })
  .superRefine((contact, context) => {
    if (contact.contactPreference === "phone" && !contact.phone) {
      context.addIssue({
        code: "custom",
        message: "Укажите телефон для связи.",
        path: ["phone"],
      });
    }
  });

export const leadSubmissionSchema = z.object({
  contact: leadContactSchema,
  configuration: z.record(z.string(), z.string()),
  estimate: z.object({
    area: z.number().int().positive(),
    currency: z.string().length(3),
    durationMonths: z.number().int().positive(),
    estimateId: z.string().trim().min(1).max(120),
    high: z.number().int().positive(),
    low: z.number().int().positive(),
    pricingVersion: z.string().trim().min(1).max(40),
  }),
  attribution: z.record(z.string(), z.string()),
  context: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean()]),
  ),
});

export type ContactPreference = z.infer<typeof contactPreferenceSchema>;
export type LeadContact = z.infer<typeof leadContactSchema>;
export type LeadSubmission = z.infer<typeof leadSubmissionSchema>;

export interface LeadReceipt {
  id: string;
  acceptedAt: string;
}
