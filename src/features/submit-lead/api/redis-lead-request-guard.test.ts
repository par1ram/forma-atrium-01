import { describe, expect, it } from "vitest";

import type { LeadResponse } from "../model/lead-request";
import { createRedisLeadRequestGuard } from "./redis-lead-request-guard";

const completedResponse: LeadResponse = {
  acceptedAt: "2026-07-10T08:00:00.000Z",
  estimateId: "estimate-01",
  leadId: "lead-01",
  ok: true,
};

function createRedisFetch() {
  const values = new Map<string, string>();
  const counters = new Map<string, number>();

  const fetchImpl: typeof fetch = async (_input, init) => {
    const command = JSON.parse(String(init?.body)) as string[];
    const operation = command[0];
    let result: unknown = null;

    if (operation === "SET") {
      const [, key, value] = command;
      result = values.has(key) ? null : "OK";

      if (result === "OK") {
        values.set(key, value);
      }
    } else if (operation === "GET") {
      result = values.get(command[1]) ?? null;
    } else if (operation === "EVAL") {
      const [, script, , key, ...args] = command;

      if (script.includes("INCR")) {
        const count = (counters.get(key) ?? 0) + 1;
        counters.set(key, count);
        result = [String(count), args[0]];
      } else {
        const current = values.get(key);
        const record = current
          ? (JSON.parse(current) as { fingerprint?: string })
          : null;

        if (!record || record.fingerprint !== args[0]) {
          result = 0;
        } else if (script.includes('redis.call("DEL"')) {
          values.delete(key);
          result = 1;
        } else {
          values.set(key, args[1]);
          result = 1;
        }
      }
    }

    return new Response(JSON.stringify({ result }), {
      headers: { "content-type": "application/json" },
      status: 200,
    });
  };

  return fetchImpl;
}

describe("redis lead request guard", () => {
  it("atomically claims, completes and replays a request", async () => {
    const guard = createRedisLeadRequestGuard({
      fetchImpl: createRedisFetch(),
      token: "secret",
      url: "https://kv.example",
    });

    await expect(guard.claim("key", "fingerprint")).resolves.toEqual({
      status: "acquired",
    });
    await expect(guard.claim("key", "fingerprint")).resolves.toEqual({
      status: "pending",
    });
    await expect(guard.claim("key", "other")).resolves.toEqual({
      status: "conflict",
    });
    await expect(
      guard.complete("key", "other", completedResponse),
    ).rejects.toThrow("lost the pending request state");

    await guard.complete("key", "fingerprint", completedResponse);

    await expect(guard.claim("key", "fingerprint")).resolves.toEqual({
      response: completedResponse,
      status: "complete",
    });
  });

  it("shares a distributed rate-limit counter", async () => {
    const fetchImpl = createRedisFetch();
    const firstGuard = createRedisLeadRequestGuard({
      fetchImpl,
      token: "secret",
      url: "https://kv.example",
    });
    const secondGuard = createRedisLeadRequestGuard({
      fetchImpl,
      token: "secret",
      url: "https://kv.example",
    });

    for (let request = 0; request < 5; request += 1) {
      await expect(
        (request % 2 ? firstGuard : secondGuard).checkRateLimit("client"),
      ).resolves.toMatchObject({ allowed: true });
    }

    await expect(firstGuard.checkRateLimit("client")).resolves.toMatchObject({
      allowed: false,
    });
  });
});
