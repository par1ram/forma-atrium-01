import { describe, expect, it } from "vitest";

import { leadRequestSchema } from "./lead-request";

const request = {
  attribution: { landingSource: "atrium-01" },
  clientEstimateId: "A01-LL-STA-COM",
  configuration: {
    facade: "light-limestone",
    glazing: "standard",
    package: "comfort",
  },
  contact: {
    consent: true,
    consentedAt: "2026-06-22T12:00:00.000Z",
    contactPreference: "email",
    email: "client@example.com",
    name: "Анна",
  },
  context: {
    anonymousSessionId: "a8d2d8f0-a76f-4f4b-826d-0ad7dd120911",
    fallback: true,
    qualityTier: "fallback",
  },
  idempotencyKey: "c8283e22-d424-46f6-b9dd-7e2dc5c95ee8",
  locale: "ru",
  website: "",
};

describe("leadRequestSchema", () => {
  it("accepts the complete lead context", () => {
    expect(leadRequestSchema.parse(request)).toMatchObject({
      clientEstimateId: "A01-LL-STA-COM",
      configuration: { package: "comfort" },
      locale: "ru",
    });
  });

  it("rejects an invalid configuration", () => {
    expect(
      leadRequestSchema.safeParse({
        ...request,
        configuration: { ...request.configuration, package: "ultra" },
      }).success,
    ).toBe(false);
  });

  it("defaults older clients to English", () => {
    expect(
      leadRequestSchema.parse({ ...request, locale: undefined }).locale,
    ).toBe("en");
  });
});
