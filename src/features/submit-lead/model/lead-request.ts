import { z } from "zod";

import { configurationSchema } from "@/entities/configuration/schema";
import { leadContactSchema } from "@/entities/lead";
import {
  defaultSiteLocale,
  siteLocales,
} from "@/shared/config/i18n";

const optionalMetadata = z
  .string()
  .trim()
  .max(500)
  .transform((value) => value || undefined)
  .optional();

export const leadAttributionSchema = z.object({
  landingSource: z.string().trim().min(1).max(80),
  referrer: optionalMetadata,
  utmCampaign: optionalMetadata,
  utmContent: optionalMetadata,
  utmMedium: optionalMetadata,
  utmSource: optionalMetadata,
  utmTerm: optionalMetadata,
});

export const leadContextSchema = z.object({
  anonymousSessionId: z.uuid(),
  fallback: z.boolean(),
  qualityTier: z.enum(["checking", "fallback", "high"]),
});

export const leadRequestSchema = z.object({
  attribution: leadAttributionSchema,
  clientEstimateId: z.string().trim().min(1).max(120),
  configuration: configurationSchema,
  contact: leadContactSchema,
  context: leadContextSchema,
  idempotencyKey: z.uuid(),
  locale: z.enum(siteLocales).default(defaultSiteLocale),
  website: z.string().max(200).default(""),
});

export const leadSuccessResponseSchema = z.object({
  acceptedAt: z.iso.datetime(),
  estimateId: z.string(),
  leadId: z.string(),
  ok: z.literal(true),
});

export const leadErrorResponseSchema = z.object({
  code: z.enum([
    "invalid_request",
    "idempotency_conflict",
    "request_in_progress",
    "rate_limited",
    "crm_unavailable",
  ]),
  fieldErrors: z.record(z.string(), z.array(z.string())).optional(),
  message: z.string(),
  ok: z.literal(false),
  retryable: z.boolean(),
});

export const leadResponseSchema = z.discriminatedUnion("ok", [
  leadSuccessResponseSchema,
  leadErrorResponseSchema,
]);

export type LeadRequest = z.infer<typeof leadRequestSchema>;
export type LeadResponse = z.infer<typeof leadResponseSchema>;
