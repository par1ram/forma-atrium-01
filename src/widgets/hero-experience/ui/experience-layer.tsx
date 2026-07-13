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
import { createPortal } from "react-dom";

import {
  readCapabilitySnapshot,
  readGraphicsPreference,
  selectExperienceMode,
  writeGraphicsPreference,
  type ExperienceMode,
  type GraphicsPreference,
} from "@/features/select-experience-mode";
import { useExperienceStore } from "@/features/explore-building";
import { analytics } from "@/features/track-analytics";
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

  if (
    forcedMode === "fallback" ||
    forcedMode === "low" ||
    forcedMode === "high"
  ) {
    return forcedMode;
  }

  return null;
}

export function ExperienceLayer() {
  const [mode, setMode] = useState<ExperienceMode | null>(null);
  const [preference, setPreference] =
    useState<GraphicsPreference>("auto");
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
  const activeHotspot = useExperienceStore(
    (state) => state.activeHotspot,
  );
  const exploreMode = useExperienceStore((state) => state.exploreMode);
  const setExploreMode = useExperienceStore(
    (state) => state.setExploreMode,
  );
  const reducedMotion = useExperienceStore(
    (state) => state.reducedMotion,
  );
  const landingTracked = useRef(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const storedPreference = readGraphicsPreference();
      const forcedMode = getForcedMode();
      const capabilitySnapshot = readCapabilitySnapshot();
      const selectedMode =
        forcedMode ??
        selectExperienceMode(capabilitySnapshot, storedPreference);
      const reason: FallbackReason =
        selectedMode !== "fallback"
          ? null
          : forcedMode === "fallback"
            ? "forced"
            : "unavailable";

      setReducedMotion(capabilitySnapshot.reducedMotion);
      setPreference(storedPreference);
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

    const timeout = window.setTimeout(handleFailure, 60_000);

    return () => window.clearTimeout(timeout);
  }, [handleFailure, mode, ready]);

  const handleQualityToggle = useCallback(() => {
    const nextPreference = preference === "low" ? "auto" : "low";
    const nextMode = selectExperienceMode(
      readCapabilitySnapshot(),
      nextPreference,
    );

    writeGraphicsPreference(nextPreference);
    setPreference(nextPreference);
    setProgress(0);
    setReady(false);
    setFallbackReason(
      nextMode === "fallback" ? "unavailable" : null,
    );
    setMode(nextMode);
    setRenderMode(nextMode);
    analytics.track({
      name: "experience_mode_selected",
      eventVersion: 1,
      properties: { mode: nextMode, source: "manual" },
    });
    if (nextMode !== "fallback") {
      analytics.track({
        name: "three_loading_started",
        eventVersion: 1,
        properties: { qualityTier: nextMode },
      });
    }
  }, [preference, setRenderMode]);

  const handleExploreToggle = useCallback(() => {
    const nextExploreMode = !exploreMode;
    setExploreMode(nextExploreMode);

    if (nextExploreMode) {
      analytics.track({
        name: "explore_started",
        eventVersion: 1,
        properties: { source: "direct-control" },
      });
    }
  }, [exploreMode, setExploreMode]);

  const canToggleQuality =
    mode !== null &&
    mode !== "fallback" &&
    (mode === "high" || preference === "low");
  const status =
    mode === null
      ? "Проверяем графику…"
      : mode === "fallback"
        ? fallbackReason === "unavailable"
          ? "WebGL недоступен"
            : fallbackReason === "render-error"
              ? "Ошибка 3D"
              : "Fallback"
        : ready
          ? `3D · ${mode.toUpperCase()}`
          : progress > 0
            ? `Загружаем 3D · ${progress}%`
            : "Подготавливаем 3D…";
  const showExploreControl =
    ready &&
    mode !== null &&
    mode !== "fallback" &&
    activeChapter === "detail" &&
    activeHotspot === null &&
    !reducedMotion;
  const revealStateClass = ready ? "opacity-0" : "opacity-100";
  const webglExperience =
    mode !== null && mode !== "fallback" ? (
      <ExperienceBoundary key={mode} onFailure={handleFailure}>
        <div
          className={`pointer-events-none fixed inset-0 ${
            exploreMode ? "z-[15]" : "z-[2]"
          }`}
          data-experience-mode={mode}
        >
          <WebGLExperience
            onFailure={handleFailure}
            onProgress={handleProgress}
            onReady={handleReady}
            quality={mode}
          />
        </div>
      </ExperienceBoundary>
    ) : null;
  const exploreControl = showExploreControl ? (
    <button
      aria-pressed={exploreMode}
      className="fixed bottom-safe-bottom right-layout z-[16] min-h-11 rounded-full border border-text/24 bg-ink/72 px-5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-text backdrop-blur-md transition-[background-color,border-color,color] duration-200 hover:border-text hover:bg-text hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text"
      onClick={handleExploreToggle}
      type="button"
    >
      {exploreMode ? "Вернуться к сцене" : "Исследовать 3D"}
    </button>
  ) : null;

  return (
    <div
      className="contents"
      data-active-chapter={activeChapter}
      data-experience-mode={mode ?? "checking"}
      data-experience-ready={ready ? "true" : "false"}
      data-explore-mode={exploreMode ? "true" : "false"}
      data-testid="experience-layer"
    >
      {mode !== "fallback" ? (
        <div
          aria-hidden="true"
          className={`experience-reveal pointer-events-none absolute inset-0 z-[3] bg-black transition-opacity ease-[cubic-bezier(0.22,1,0.36,1)] ${
            reducedMotion ? "duration-[420ms]" : "duration-[1100ms]"
          } ${revealStateClass}`}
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

      <div className="absolute right-layout top-28 z-[16] font-mono text-[0.62rem] uppercase tracking-[0.16em] text-text/65">
        <span
          aria-live="polite"
          className="sr-only"
          data-testid="experience-status"
        >
          {status}
        </span>
        {canToggleQuality ? (
          <button
            className="sr-only min-h-11 rounded-full border border-text/25 bg-ink/70 px-4 py-2 text-text backdrop-blur-md transition-[border-color,color] duration-200 hover:border-text focus:not-sr-only focus:fixed focus:right-layout focus:top-28 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text"
            onClick={handleQualityToggle}
            type="button"
          >
            {preference === "low" ? "Авто качество" : "Облегчить"}
          </button>
        ) : null}
      </div>
      {typeof document !== "undefined" && exploreControl
        ? createPortal(exploreControl, document.body)
        : null}
    </div>
  );
}
