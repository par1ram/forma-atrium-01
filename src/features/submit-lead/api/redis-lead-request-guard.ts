import {
  leadResponseSchema,
  type LeadResponse,
} from "../model/lead-request";
import {
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
  type IdempotencyClaim,
  type LeadRequestGuard,
} from "./lead-request-guard";

interface RedisLeadRequestGuardOptions {
  fetchImpl?: typeof fetch;
  token: string;
  url: string;
}

interface StoredIdempotencyRecord {
  fingerprint: string;
  response?: LeadResponse;
  state: "pending" | "complete";
}

const COMPLETED_ENTRY_TTL_MS = 24 * 60 * 60 * 1_000;
const PENDING_ENTRY_TTL_MS = 30_000;
const COMPLETE_SCRIPT = `
local current = redis.call("GET", KEYS[1])
if not current then return 0 end
local ok, record = pcall(cjson.decode, current)
if not ok or record.fingerprint ~= ARGV[1] then return 0 end
redis.call("SET", KEYS[1], ARGV[2], "PX", ARGV[3])
return 1
`;
const RELEASE_SCRIPT = `
local current = redis.call("GET", KEYS[1])
if not current then return 0 end
local ok, record = pcall(cjson.decode, current)
if not ok or record.fingerprint ~= ARGV[1] then return 0 end
redis.call("DEL", KEYS[1])
return 1
`;
const RATE_LIMIT_SCRIPT = `
local count = redis.call("INCR", KEYS[1])
if count == 1 then redis.call("PEXPIRE", KEYS[1], ARGV[1]) end
local ttl = redis.call("PTTL", KEYS[1])
return { count, ttl }
`;

function delay(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function digest(value: string) {
  const bytes = new TextEncoder().encode(value);
  const result = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(result), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

function parseRecord(value: unknown): StoredIdempotencyRecord | null {
  if (typeof value !== "string") {
    return null;
  }

  try {
    const candidate = JSON.parse(value) as Record<string, unknown>;

    if (
      typeof candidate.fingerprint !== "string" ||
      (candidate.state !== "pending" && candidate.state !== "complete")
    ) {
      return null;
    }

    const response = leadResponseSchema.safeParse(candidate.response);

    return {
      fingerprint: candidate.fingerprint,
      response: response.success ? response.data : undefined,
      state: candidate.state,
    };
  } catch {
    return null;
  }
}

export function createRedisLeadRequestGuard({
  fetchImpl = fetch,
  token,
  url,
}: RedisLeadRequestGuardOptions): LeadRequestGuard {
  const command = async <Result>(parts: Array<string | number>) => {
    const response = await fetchImpl(url, {
      body: JSON.stringify(parts.map(String)),
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      method: "POST",
      signal: AbortSignal.timeout(5_000),
    });
    const payload = (await response.json().catch(() => null)) as {
      error?: unknown;
      result?: Result;
    } | null;

    if (!response.ok || !payload || payload.error) {
      throw new Error("Durable lead guard request failed");
    }

    return payload.result as Result;
  };

  const readClaim = async (
    key: string,
    fingerprint: string,
  ): Promise<IdempotencyClaim | null> => {
    const stored = parseRecord(await command<unknown>(["GET", key]));

    if (!stored) {
      return null;
    }

    if (stored.fingerprint !== fingerprint) {
      return { status: "conflict" };
    }

    return stored.state === "complete" && stored.response
      ? { response: stored.response, status: "complete" }
      : { status: "pending" };
  };

  const claim = async (
    idempotencyKey: string,
    fingerprint: string,
  ): Promise<IdempotencyClaim> => {
    const key = `forma:lead-idempotency:${idempotencyKey}`;
    const pendingRecord: StoredIdempotencyRecord = {
      fingerprint,
      state: "pending",
    };

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const acquired = await command<"OK" | null>([
        "SET",
        key,
        JSON.stringify(pendingRecord),
        "NX",
        "PX",
        PENDING_ENTRY_TTL_MS,
      ]);

      if (acquired === "OK") {
        return { status: "acquired" };
      }

      const current = await readClaim(key, fingerprint);

      if (current) {
        return current;
      }
    }

    throw new Error("Durable lead guard could not acquire request state");
  };

  return {
    async checkRateLimit(clientKey) {
      const clientDigest = await digest(clientKey);
      const [rawCount, rawTtl] = await command<[
        number | string,
        number | string,
      ]>([
        "EVAL",
        RATE_LIMIT_SCRIPT,
        1,
        `forma:lead-rate:${clientDigest}`,
        RATE_LIMIT_WINDOW_MS,
      ]);
      const count = Number(rawCount);
      const ttl = Number(rawTtl);

      if (!Number.isFinite(count) || !Number.isFinite(ttl)) {
        throw new Error("Durable lead rate limit returned invalid data");
      }

      return count > RATE_LIMIT_MAX_REQUESTS
        ? {
            allowed: false,
            retryAfterSeconds: Math.max(1, Math.ceil(ttl / 1_000)),
          }
        : { allowed: true, retryAfterSeconds: 0 };
    },

    claim,

    async complete(idempotencyKey, fingerprint, response) {
      const record: StoredIdempotencyRecord = {
        fingerprint,
        response,
        state: "complete",
      };

      const completed = await command<number>([
        "EVAL",
        COMPLETE_SCRIPT,
        1,
        `forma:lead-idempotency:${idempotencyKey}`,
        fingerprint,
        JSON.stringify(record),
        COMPLETED_ENTRY_TTL_MS,
      ]);

      if (Number(completed) !== 1) {
        throw new Error("Durable lead guard lost the pending request state");
      }
    },

    async release(idempotencyKey, fingerprint) {
      await command<number>([
        "EVAL",
        RELEASE_SCRIPT,
        1,
        `forma:lead-idempotency:${idempotencyKey}`,
        fingerprint,
      ]);
    },

    async waitForCompletion(idempotencyKey, fingerprint, timeoutMs) {
      const key = `forma:lead-idempotency:${idempotencyKey}`;
      const deadline = Date.now() + timeoutMs;

      while (Date.now() < deadline) {
        const current = await readClaim(key, fingerprint);

        if (current?.status === "complete") {
          return current.response;
        }

        if (!current || current.status === "conflict") {
          return null;
        }

        await delay(100);
      }

      return null;
    },
  };
}
