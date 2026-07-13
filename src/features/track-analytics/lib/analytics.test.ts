import { describe, expect, it, vi } from "vitest";

import { createAnalytics } from "./analytics";

describe("createAnalytics", () => {
  it("sends valid events", () => {
    const send = vi.fn();
    const analytics = createAnalytics({ send });

    analytics.track({
      name: "landing_viewed",
      eventVersion: 1,
      properties: { qualityTier: "fallback" },
    });

    expect(send).toHaveBeenCalledOnce();
  });

  it("isolates transport failures", () => {
    const analytics = createAnalytics({
      send: () => {
        throw new Error("transport unavailable");
      },
    });

    expect(() =>
      analytics.track({
        name: "hero_cta_clicked",
        eventVersion: 1,
        properties: {},
      }),
    ).not.toThrow();
  });
});
