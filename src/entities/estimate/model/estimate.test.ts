import { describe, expect, it } from "vitest";

import { calculateEstimate } from "./estimate";

const defaultConfiguration = {
  facade: "light-limestone",
  glazing: "standard",
  package: "comfort",
} as const;

describe("calculateEstimate", () => {
  it("is deterministic for the default configuration", () => {
    expect(calculateEstimate(defaultConfiguration)).toEqual({
      area: 780,
      currency: "EUR",
      durationMonths: 22,
      estimateId: "A01-LL-STA-COM",
      high: 3_020_000,
      low: 2_580_000,
      pricingVersion: "2026-06-01",
    });
  });

  it("increases the range for the Signature package", () => {
    const signature = calculateEstimate({
      ...defaultConfiguration,
      package: "signature",
    });
    const comfort = calculateEstimate(defaultConfiguration);

    expect(signature.low).toBeGreaterThan(comfort.low);
    expect(signature.durationMonths).toBe(28);
  });

  it("returns stable ids for equivalent input", () => {
    expect(calculateEstimate(defaultConfiguration).estimateId).toBe(
      calculateEstimate(defaultConfiguration).estimateId,
    );
  });
});
