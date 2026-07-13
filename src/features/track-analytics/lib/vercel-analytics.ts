"use client";

import { track } from "@vercel/analytics";

import { readAnonymousSessionId } from "@/shared/lib/session";

import { createAnalytics } from "./analytics";

function getViewportCategory(width: number) {
  if (width < 768) {
    return "mobile";
  }

  return width < 1_200 ? "tablet" : "desktop";
}

export function readCommonAnalyticsProperties() {
  if (typeof window === "undefined") {
    return {
      activeChapter: "unknown",
      qualityTier: "checking",
      reducedMotion: false,
      viewportCategory: "unknown",
    };
  }

  const experienceLayer = document.querySelector<HTMLElement>(
    "[data-testid='experience-layer']",
  );

  return {
    activeChapter: experienceLayer?.dataset.activeChapter ?? "arrival",
    anonymousSessionId: readAnonymousSessionId(),
    qualityTier: experienceLayer?.dataset.experienceMode ?? "checking",
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    viewportCategory: getViewportCategory(window.innerWidth),
  };
}

export const analytics = createAnalytics({
  send(event) {
    track(event.name, {
      ...readCommonAnalyticsProperties(),
      ...event.properties,
      eventVersion: event.eventVersion,
    });
  },
});
