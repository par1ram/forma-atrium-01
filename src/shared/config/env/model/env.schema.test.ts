import { describe, expect, it } from "vitest";

import { serverEnvSchema } from "./env.schema";

describe("serverEnvSchema", () => {
  it("uses safe local defaults", () => {
    expect(serverEnvSchema.parse({})).toEqual({
      CRM_MODE: "mock",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    });
  });

  it("requires a webhook URL in webhook mode", () => {
    expect(() => serverEnvSchema.parse({ CRM_MODE: "webhook" })).toThrow(
      "CRM_WEBHOOK_URL",
    );
  });

  it("requires durable KV credentials in webhook mode", () => {
    expect(() =>
      serverEnvSchema.parse({
        CRM_MODE: "webhook",
        CRM_WEBHOOK_URL: "https://crm.example/webhook",
      }),
    ).toThrow("Durable KV");
  });

  it("accepts webhook mode with complete durable credentials", () => {
    expect(
      serverEnvSchema.parse({
        CRM_MODE: "webhook",
        CRM_WEBHOOK_URL: "https://crm.example/webhook",
        KV_REST_API_TOKEN: "secret",
        KV_REST_API_URL: "https://kv.example",
      }),
    ).toMatchObject({
      CRM_MODE: "webhook",
      KV_REST_API_TOKEN: "secret",
      KV_REST_API_URL: "https://kv.example",
    });
  });

  it("rejects incomplete durable credentials", () => {
    expect(() =>
      serverEnvSchema.parse({ KV_REST_API_URL: "https://kv.example" }),
    ).toThrow("must be provided together");
  });
});
