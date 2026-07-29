import { create } from "zustand";

import type { HotspotId } from "@/entities/building/model";

export const storyChapterIds = [
  "arrival",
  "form",
  "detail",
  "personalize",
] as const;

export type StoryChapterId = (typeof storyChapterIds)[number];
export type ExperienceRenderMode = "checking" | "fallback" | "high";

interface ExperienceState {
  activeChapter: StoryChapterId;
  activeHotspot: HotspotId | null;
  progress: number;
  reducedMotion: boolean;
  renderMode: ExperienceRenderMode;
  setActiveChapter: (chapter: StoryChapterId) => void;
  setActiveHotspot: (hotspot: HotspotId | null) => void;
  setProgress: (progress: number) => void;
  setReducedMotion: (reduced: boolean) => void;
  setRenderMode: (mode: ExperienceRenderMode) => void;
}

export const useExperienceStore = create<ExperienceState>((set) => ({
  activeChapter: "arrival",
  activeHotspot: null,
  progress: 0,
  reducedMotion: false,
  renderMode: "checking",
  setActiveChapter: (activeChapter) => set({ activeChapter }),
  setActiveHotspot: (activeHotspot) => set({ activeHotspot }),
  setProgress: (progress) => set({ progress }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setRenderMode: (renderMode) => set({ renderMode }),
}));
