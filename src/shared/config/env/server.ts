import "server-only";

import { serverEnvSchema } from "./model/env.schema";

export const serverEnv = serverEnvSchema.parse({
  CRM_MODE: process.env.CRM_MODE,
  CRM_WEBHOOK_URL: process.env.CRM_WEBHOOK_URL,
  KV_REST_API_TOKEN: process.env.KV_REST_API_TOKEN,
  KV_REST_API_URL: process.env.KV_REST_API_URL,
  NEXT_PUBLIC_SITE_URL:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined),
});
