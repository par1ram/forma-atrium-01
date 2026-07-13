import { z } from "zod";

import { pricingVersion } from "./estimate";

const estimateConfigurationSchema = z.object({
  facade: z.enum([
    "light-limestone",
    "charred-timber",
    "graphite-metal",
  ]),
  glazing: z.enum(["standard", "panoramic", "solar-control"]),
  package: z.enum(["shell", "comfort", "signature"]),
});

export const estimateInputSchema = z.object({
  configuration: estimateConfigurationSchema,
  pricingVersion: z.literal(pricingVersion),
});

export const estimateResultSchema = z.object({
  area: z.literal(780),
  currency: z.literal("EUR"),
  durationMonths: z.number().int().positive(),
  estimateId: z.string(),
  high: z.number().int().positive(),
  low: z.number().int().positive(),
  pricingVersion: z.literal(pricingVersion),
});

export type EstimateResult = z.infer<typeof estimateResultSchema>;
