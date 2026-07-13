import { create } from "zustand";

import type { HotspotId } from "@/entities/building/model";

export const storyChapterIds = [
  "arrival",
  "form",
  "detail",
  "personalize",
] as const;

export type StoryChapterId = (typeof storyChapterIds)[number];
export type ExperienceRenderMode =
  | "checking"
  | "fallback"
  | "low"
  | "high";

interface ExperienceState {
  activeChapter: StoryChapterId;
  activeHotspot: HotspotId | null;
  exploreMode: boolean;
  progress: number;
  reducedMotion: boolean;
  renderMode: ExperienceRenderMode;
  setActiveChapter: (chapter: StoryChapterId) => void;
  setActiveHotspot: (hotspot: HotspotId | null) => void;
  setExploreMode: (enabled: boolean) => void;
  setProgress: (progress: number) => void;
  setReducedMotion: (reduced: boolean) => void;
  setRenderMode: (mode: ExperienceRenderMode) => void;
}

export const useExperienceStore = create<ExperienceState>((set) => ({
  activeChapter: "arrival",
  activeHotspot: null,
  exploreMode: false,
  progress: 0,
  reducedMotion: false,
  renderMode: "checking",
  setActiveChapter: (activeChapter) =>
    set((state) => ({
      activeChapter,
      exploreMode:
        activeChapter === "detail" ? state.exploreMode : false,
    })),
  setActiveHotspot: (activeHotspot) => set({ activeHotspot }),
  setExploreMode: (exploreMode) => set({ exploreMode }),
  setProgress: (progress) => set({ progress }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setRenderMode: (renderMode) =>
    set((state) => ({
      exploreMode:
        renderMode === "fallback" ? false : state.exploreMode,
      renderMode,
    })),
}));
