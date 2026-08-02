"use client";

import { useEffect, useRef } from "react";

import {
  getBuildingHotspot,
  type HotspotId,
} from "@/entities/building/model";
import type { LandingDictionary } from "@/shared/config/i18n";

interface HotspotPanelProps {
  activeHotspot: HotspotId | null;
  copy: LandingDictionary["hotspots"];
  onClose: () => void;
}

export function HotspotPanel({
  activeHotspot,
  copy,
  onClose,
}: HotspotPanelProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const hotspot = activeHotspot
    ? getBuildingHotspot(activeHotspot)
    : undefined;
  const content = hotspot ? copy.items[hotspot.id] : undefined;

  useEffect(() => {
    if (!activeHotspot) {
      return;
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      onClose();
      document
        .querySelector<HTMLElement>(
          `[data-hotspot-trigger="${activeHotspot}"]`,
        )
        ?.focus();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeHotspot, onClose]);

  if (!hotspot || !content) {
    return null;
  }

  const handleClose = (restoreFocus = true) => {
    onClose();

    if (restoreFocus) {
      document
        .querySelector<HTMLElement>(
          `[data-hotspot-trigger="${hotspot.id}"]`,
        )
        ?.focus();
    }
  };

  return (
    <aside
      aria-labelledby="hotspot-panel-title"
      aria-describedby="hotspot-panel-description"
      aria-modal="false"
      className="fixed inset-x-0 bottom-0 z-40 max-h-[85svh] overflow-y-auto overscroll-contain border-t border-text/20 bg-ink/95 px-layout pb-safe-bottom pt-6 text-text shadow-2xl backdrop-blur-md sm:inset-x-auto sm:bottom-layout sm:right-layout sm:w-[min(28rem,calc(100vw-2rem))] sm:rounded-md sm:border"
      role="dialog"
    >
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/55">
            {copy.panelEyebrow}
          </p>
          <h3
            className="mt-3 text-3xl font-light tracking-[-0.04em]"
            id="hotspot-panel-title"
          >
            {content.title}
          </h3>
        </div>
        <button
          aria-label={copy.closeLabel}
          className="min-h-11 min-w-11 rounded-full border border-text/25 text-xl transition-colors duration-200 hover:border-text hover:bg-text hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text"
          onClick={() => handleClose()}
          ref={closeButtonRef}
          type="button"
        >
          ×
        </button>
      </div>
      <p
        className="mt-6 text-pretty leading-7 text-text/72"
        id="hotspot-panel-description"
      >
        {content.description}
      </p>
      <dl className="mt-6 border-t border-text/20 pt-5">
        <dt className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/55">
          {content.factLabel}
        </dt>
        <dd className="mt-2 text-2xl">{content.fact}</dd>
      </dl>
      {(hotspot.id === "facade" || hotspot.id === "glazing") && (
        <a
          className="mt-7 inline-flex min-h-11 items-center rounded-full border border-text/30 px-5 text-sm uppercase tracking-[0.12em] transition-colors duration-200 hover:border-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text"
          href="#configurator"
          onClick={() => handleClose(false)}
        >
          {copy.configureAction}
        </a>
      )}
    </aside>
  );
}
