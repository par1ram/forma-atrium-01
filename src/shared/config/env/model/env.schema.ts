import { z } from "zod";

const optionalUrl = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.url().optional(),
);

export const serverEnvSchema = z
  .object({
    CRM_MODE: z.enum(["mock", "webhook"]).default("mock"),
    CRM_WEBHOOK_URL: optionalUrl,
    KV_REST_API_TOKEN: z
      .string()
      .trim()
      .min(1)
      .optional(),
    KV_REST_API_URL: optionalUrl,
    NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  })
  .superRefine((environment, context) => {
    if (environment.CRM_MODE === "webhook" && !environment.CRM_WEBHOOK_URL) {
      context.addIssue({
        code: "custom",
        message: "CRM_WEBHOOK_URL is required when CRM_MODE=webhook",
        path: ["CRM_WEBHOOK_URL"],
      });
    }

    const hasKvUrl = Boolean(environment.KV_REST_API_URL);
    const hasKvToken = Boolean(environment.KV_REST_API_TOKEN);

    if (hasKvUrl !== hasKvToken) {
      context.addIssue({
        code: "custom",
        message:
          "KV_REST_API_URL and KV_REST_API_TOKEN must be provided together",
        path: [hasKvUrl ? "KV_REST_API_TOKEN" : "KV_REST_API_URL"],
      });
    }

    if (environment.CRM_MODE === "webhook" && (!hasKvUrl || !hasKvToken)) {
      context.addIssue({
        code: "custom",
        message:
          "Durable KV is required for webhook CRM idempotency and rate limiting",
        path: ["KV_REST_API_URL"],
      });
    }
  });

export type ServerEnvironment = z.infer<typeof serverEnvSchema>;
