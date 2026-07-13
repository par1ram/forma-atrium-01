import "server-only";

import { serverEnv } from "@/shared/config/env";

import {
  createMemoryLeadRequestGuard,
  type LeadRequestGuard,
} from "./lead-request-guard";
import { createRedisLeadRequestGuard } from "./redis-lead-request-guard";

const memoryLeadRequestGuard = createMemoryLeadRequestGuard();

export function getLeadRequestGuard(): LeadRequestGuard {
  if (serverEnv.KV_REST_API_URL && serverEnv.KV_REST_API_TOKEN) {
    return createRedisLeadRequestGuard({
      token: serverEnv.KV_REST_API_TOKEN,
      url: serverEnv.KV_REST_API_URL,
    });
  }

  return memoryLeadRequestGuard;
}
