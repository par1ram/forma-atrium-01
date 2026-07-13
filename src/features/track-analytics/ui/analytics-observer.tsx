"use client";

import { useEffect } from "react";

import { analytics } from "../lib/vercel-analytics";

const observedSections = new Set<string>();

function trackSection(section: Element) {
  if (observedSections.has(section.id)) {
    return;
  }

  observedSections.add(section.id);

  if (section.id === "configurator") {
    analytics.track({
      eventVersion: 1,
      name: "configurator_viewed",
      properties: { section: "configurator" },
    });
  }

  if (section.id === "estimate") {
    analytics.track({
      eventVersion: 1,
      name: "estimate_viewed",
      properties: {
        estimateId:
          (section as HTMLElement).dataset.estimateId ?? "unknown",
      },
    });
  }
}

export function AnalyticsObserver() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const control = event.target.closest<HTMLElement>(
        "[data-analytics-event='hero_cta_clicked']",
      );

      if (!control) {
        return;
      }

      analytics.track({
        eventVersion: 1,
        name: "hero_cta_clicked",
        properties: {
          source: control.dataset.analyticsSource ?? "unknown",
        },
      });
    };
    const sections = ["configurator", "estimate"]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
            trackSection(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: [0.35] },
    );

    document.addEventListener("click", handleClick);
    sections.forEach((section) => observer.observe(section));

    return () => {
      document.removeEventListener("click", handleClick);
      observer.disconnect();
    };
  }, []);

  return null;
}
