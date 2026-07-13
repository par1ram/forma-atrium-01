import { describe, expect, it } from "vitest";

import type { LeadResponse } from "../model/lead-request";
import {
  createMemoryLeadRequestGuard,
  RATE_LIMIT_MAX_REQUESTS,
} from "./lead-request-guard";

const response: LeadResponse = {
  acceptedAt: "2026-07-10T08:00:00.000Z",
  estimateId: "estimate-01",
  leadId: "lead-01",
  ok: true,
};

describe("memory lead request guard", () => {
  it("serializes concurrent submissions and shares the completed response", async () => {
    const guard = createMemoryLeadRequestGuard();

    await expect(guard.claim("key", "fingerprint")).resolves.toEqual({
      status: "acquired",
    });
    await expect(guard.claim("key", "fingerprint")).resolves.toEqual({
      status: "pending",
    });

    const pending = guard.waitForCompletion("key", "fingerprint", 100);
    await guard.complete("key", "fingerprint", response);

    await expect(pending).resolves.toEqual(response);
    await expect(guard.claim("key", "fingerprint")).resolves.toEqual({
      response,
      status: "complete",
    });
  });

  it("rejects reuse of a key for a different payload", async () => {
    const guard = createMemoryLeadRequestGuard();

    await guard.claim("key", "first");

    await expect(guard.claim("key", "second")).resolves.toEqual({
      status: "conflict",
    });
    await expect(
      guard.complete("key", "second", response),
    ).rejects.toThrow("lost the pending request state");
  });

  it("releases failed submissions so they can be retried", async () => {
    const guard = createMemoryLeadRequestGuard();

    await guard.claim("key", "fingerprint");
    const pending = guard.waitForCompletion("key", "fingerprint", 100);
    await guard.release("key", "fingerprint");

    await expect(pending).resolves.toBeNull();
    await expect(guard.claim("key", "fingerprint")).resolves.toEqual({
      status: "acquired",
    });
  });

  it("enforces the request budget per client", async () => {
    const guard = createMemoryLeadRequestGuard();

    for (let request = 0; request < RATE_LIMIT_MAX_REQUESTS; request += 1) {
      await expect(guard.checkRateLimit("client")).resolves.toMatchObject({
        allowed: true,
      });
    }

    await expect(guard.checkRateLimit("client")).resolves.toMatchObject({
      allowed: false,
    });
  });
});
