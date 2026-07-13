import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ track: vi.fn() }));

vi.mock("@vercel/analytics", () => ({ track: mocks.track }));

import { analytics } from "./vercel-analytics";

afterEach(() => {
  mocks.track.mockReset();
  vi.unstubAllGlobals();
});

describe("Vercel analytics transport", () => {
  it("preserves the event version when browser context is unavailable", () => {
    analytics.track({
      eventVersion: 1,
      name: "landing_viewed",
      properties: { entryMode: "fallback" },
    });

    expect(mocks.track).toHaveBeenCalledWith(
      "landing_viewed",
      expect.objectContaining({
        activeChapter: "unknown",
        entryMode: "fallback",
        eventVersion: 1,
        qualityTier: "checking",
        viewportCategory: "unknown",
      }),
    );
  });

  it("adds anonymous, viewport, motion and experience context", () => {
    const storage = new Map<string, string>();

    vi.stubGlobal("window", {
      innerWidth: 390,
      matchMedia: () => ({ matches: true }),
    });
    vi.stubGlobal("document", {
      querySelector: () => ({
        dataset: {
          activeChapter: "detail",
          experienceMode: "low",
        },
      }),
    });
    vi.stubGlobal("sessionStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });

    analytics.track({
      eventVersion: 1,
      name: "explore_started",
      properties: { source: "direct-control" },
    });

    expect(mocks.track).toHaveBeenCalledWith(
      "explore_started",
      expect.objectContaining({
        activeChapter: "detail",
        anonymousSessionId: expect.any(String),
        eventVersion: 1,
        qualityTier: "low",
        reducedMotion: true,
        viewportCategory: "mobile",
      }),
    );
  });
});
