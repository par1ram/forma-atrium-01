"use client";

import dynamic from "next/dynamic";
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal, preload } from "react-dom";

import {
  readCapabilitySnapshot,
  selectExperienceMode,
  type ExperienceMode,
} from "@/features/select-experience-mode";
import { useExperienceStore } from "@/features/explore-building";
import { analytics } from "@/features/track-analytics";
import type { LandingDictionary } from "@/shared/config/i18n";
import { atriumModelPath } from "@/shared/config/three-assets";
import { errorReporter } from "@/shared/lib/error-reporting";

const WebGLExperience = dynamic(
  () =>
    import("./webgl-experience").then((module) => module.WebGLExperience),
  {
    loading: () => null,
    ssr: false,
  },
);

interface ExperienceBoundaryProps {
  children: ReactNode;
  onFailure: () => void;
}

interface ExperienceBoundaryState {
  failed: boolean;
}

type FallbackReason = "forced" | "unavailable" | "render-error" | null;

class ExperienceBoundary extends Component<
  ExperienceBoundaryProps,
  ExperienceBoundaryState
> {
  state: ExperienceBoundaryState = { failed: false };

  static getDerivedStateFromError(): ExperienceBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    errorReporter.capture(error, { boundary: "webgl-experience" });
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function getForcedMode(): ExperienceMode | null {
  const params = new URLSearchParams(window.location.search);
  const forcedMode = params.get("experience");

  if (forcedMode === "fallback" || forcedMode === "high") {
    return forcedMode;
  }

  // Keep old preview links working without restoring the retired low tier.
  if (forcedMode === "low") {
    return "high";
  }

  return null;
}

export function ExperienceLayer({
  copy,
}: {
  copy: LandingDictionary["experience"];
}) {
  const [mode, setMode] = useState<ExperienceMode | null>(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fallbackReason, setFallbackReason] =
    useState<FallbackReason>(null);
  const setRenderMode = useExperienceStore(
    (state) => state.setRenderMode,
  );
  const setReducedMotion = useExperienceStore(
    (state) => state.setReducedMotion,
  );
  const activeChapter = useExperienceStore(
    (state) => state.activeChapter,
  );
  const landingTracked = useRef(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const forcedMode = getForcedMode();
      const capabilitySnapshot = readCapabilitySnapshot();
      const selectedMode =
        forcedMode ?? selectExperienceMode(capabilitySnapshot);
      const reason: FallbackReason =
        selectedMode !== "fallback"
          ? null
          : forcedMode === "fallback"
            ? "forced"
            : "unavailable";

      if (selectedMode !== "fallback") {
        preload(atriumModelPath, {
          as: "fetch",
          crossOrigin: "anonymous",
          fetchPriority: "high",
          type: "model/gltf-binary",
        });
      }

      setReducedMotion(false);
      setFallbackReason(reason);
      setMode(selectedMode);
      setRenderMode(selectedMode);

      if (!landingTracked.current) {
        landingTracked.current = true;
        analytics.track({
          name: "landing_viewed",
          eventVersion: 1,
          properties: { entryMode: selectedMode },
        });
      }

      analytics.track({
        name: "experience_mode_selected",
        eventVersion: 1,
        properties: { mode: selectedMode },
      });

      if (selectedMode === "fallback") {
        analytics.track({
          name: "fallback_used",
          eventVersion: 1,
          properties: { source: forcedMode ? "query" : "capability" },
        });
      } else {
        analytics.track({
          name: "three_loading_started",
          eventVersion: 1,
          properties: { qualityTier: selectedMode },
        });
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [setReducedMotion, setRenderMode]);

  const handleReady = useCallback(() => {
    setProgress(100);
    setReady(true);
    analytics.track({
      name: "three_loading_succeeded",
      eventVersion: 1,
      properties: { qualityTier: mode ?? "unknown" },
    });
  }, [mode]);

  const handleFailure = useCallback(() => {
    setProgress(0);
    setReady(false);
    setFallbackReason("render-error");
    setMode("fallback");
    setRenderMode("fallback");
    analytics.track({
      name: "three_loading_failed",
      eventVersion: 1,
      properties: { stage: "render" },
    });
  }, [setRenderMode]);

  const handleProgress = useCallback((nextProgress: number) => {
    setProgress(Math.max(0, Math.min(100, Math.round(nextProgress))));
  }, []);

  useEffect(() => {
    if (mode === null || mode === "fallback" || ready) {
      return;
    }

    const timeout = window.setTimeout(handleFailure, 180_000);

    return () => window.clearTimeout(timeout);
  }, [handleFailure, mode, ready]);

  const status =
    mode === null
      ? copy.checking
      : mode === "fallback"
        ? fallbackReason === "unavailable"
          ? copy.webglUnavailable
            : fallbackReason === "render-error"
              ? copy.renderError
              : copy.fallback
        : ready
          ? "3D · MAX"
          : progress > 0
            ? `${copy.loading} · ${progress}%`
            : copy.preparing;
  const revealStateClass = ready ? "opacity-0" : "opacity-100";
  const webglExperience =
    mode !== null && mode !== "fallback" ? (
      <ExperienceBoundary key={mode} onFailure={handleFailure}>
        <div
          className="pointer-events-none fixed inset-0 z-[2]"
          data-experience-mode={mode}
        >
          <WebGLExperience
            onFailure={handleFailure}
            onProgress={handleProgress}
            onReady={handleReady}
          />
        </div>
      </ExperienceBoundary>
    ) : null;

  return (
    <div
      className="contents"
      data-active-chapter={activeChapter}
      data-experience-mode={mode ?? "checking"}
      data-experience-ready={ready ? "true" : "false"}
      data-testid="experience-layer"
    >
      {mode !== "fallback" ? (
        <div
          aria-hidden="true"
          className={`experience-reveal pointer-events-none absolute inset-0 z-[3] bg-black transition-opacity duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${revealStateClass}`}
          data-testid="experience-reveal"
        />
      ) : null}

      {mode === "fallback" ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[2] overflow-hidden bg-[#070a0e]"
          data-testid="fallback-scene"
        >
          <div className="absolute inset-0 bg-[url('/images/fallback/atrium-01-arrival-v1.jpg')] bg-cover bg-[68%_center]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,6,8,0.08),rgba(4,6,8,0.48)),radial-gradient(circle_at_68%_40%,transparent_0%,rgba(4,6,8,0.18)_48%,rgba(4,6,8,0.72)_100%)]" />
        </div>
      ) : null}

      {typeof document !== "undefined" && webglExperience
        ? createPortal(webglExperience, document.body)
        : null}

      <span
        aria-live="polite"
        className="sr-only"
        data-testid="experience-status"
      >
        {status}
      </span>
    </div>
  );
}
