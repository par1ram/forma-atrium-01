import type { LeadResponse } from "../model/lead-request";

export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1_000;
export const RATE_LIMIT_MAX_REQUESTS = 5;

export type IdempotencyClaim =
  | { status: "acquired" }
  | { status: "conflict" }
  | { status: "pending" }
  | { response: LeadResponse; status: "complete" };

export interface LeadRequestGuard {
  checkRateLimit(
    clientKey: string,
  ): Promise<{ allowed: boolean; retryAfterSeconds: number }>;
  claim(idempotencyKey: string, fingerprint: string): Promise<IdempotencyClaim>;
  complete(
    idempotencyKey: string,
    fingerprint: string,
    response: LeadResponse,
  ): Promise<void>;
  release(idempotencyKey: string, fingerprint: string): Promise<void>;
  waitForCompletion(
    idempotencyKey: string,
    fingerprint: string,
    timeoutMs: number,
  ): Promise<LeadResponse | null>;
}

interface MemoryIdempotencyEntry {
  expiresAt: number;
  fingerprint: string;
  response?: LeadResponse;
  waiters: Set<(response: LeadResponse | null) => void>;
}

interface MemoryRateLimitEntry {
  count: number;
  resetAt: number;
}

const COMPLETED_ENTRY_TTL_MS = 24 * 60 * 60 * 1_000;
const PENDING_ENTRY_TTL_MS = 30_000;

export function createMemoryLeadRequestGuard(): LeadRequestGuard {
  const idempotencyEntries = new Map<string, MemoryIdempotencyEntry>();
  const rateLimitEntries = new Map<string, MemoryRateLimitEntry>();

  const cleanup = (now: number) => {
    for (const [key, entry] of idempotencyEntries) {
      if (entry.expiresAt <= now) {
        entry.waiters.forEach((resolve) => resolve(null));
        idempotencyEntries.delete(key);
      }
    }

    for (const [key, entry] of rateLimitEntries) {
      if (entry.resetAt <= now) {
        rateLimitEntries.delete(key);
      }
    }
  };

  return {
    async checkRateLimit(clientKey) {
      const now = Date.now();
      cleanup(now);
      const current = rateLimitEntries.get(clientKey);

      if (!current) {
        rateLimitEntries.set(clientKey, {
          count: 1,
          resetAt: now + RATE_LIMIT_WINDOW_MS,
        });
        return { allowed: true, retryAfterSeconds: 0 };
      }

      if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(
            1,
            Math.ceil((current.resetAt - now) / 1_000),
          ),
        };
      }

      current.count += 1;
      return { allowed: true, retryAfterSeconds: 0 };
    },

    async claim(idempotencyKey, fingerprint) {
      const now = Date.now();
      cleanup(now);
      const current = idempotencyEntries.get(idempotencyKey);

      if (current) {
        if (current.fingerprint !== fingerprint) {
          return { status: "conflict" };
        }

        return current.response
          ? { response: current.response, status: "complete" }
          : { status: "pending" };
      }

      idempotencyEntries.set(idempotencyKey, {
        expiresAt: now + PENDING_ENTRY_TTL_MS,
        fingerprint,
        waiters: new Set(),
      });
      return { status: "acquired" };
    },

    async complete(idempotencyKey, fingerprint, response) {
      const current = idempotencyEntries.get(idempotencyKey);

      if (!current || current.fingerprint !== fingerprint) {
        throw new Error("Memory lead guard lost the pending request state");
      }

      current.expiresAt = Date.now() + COMPLETED_ENTRY_TTL_MS;
      current.response = response;
      current.waiters.forEach((resolve) => resolve(response));
      current.waiters.clear();
    },

    async release(idempotencyKey, fingerprint) {
      const current = idempotencyEntries.get(idempotencyKey);

      if (!current || current.fingerprint !== fingerprint) {
        return;
      }

      current.waiters.forEach((resolve) => resolve(null));
      idempotencyEntries.delete(idempotencyKey);
    },

    async waitForCompletion(idempotencyKey, fingerprint, timeoutMs) {
      const current = idempotencyEntries.get(idempotencyKey);

      if (!current || current.fingerprint !== fingerprint) {
        return null;
      }

      if (current.response) {
        return current.response;
      }

      return new Promise((resolve) => {
        const handleResult = (response: LeadResponse | null) => {
          clearTimeout(timeout);
          current.waiters.delete(handleResult);
          resolve(response);
        };
        const timeout = setTimeout(() => handleResult(null), timeoutMs);

        current.waiters.add(handleResult);
      });
    },
  };
}
