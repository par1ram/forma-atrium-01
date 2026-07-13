"use client";

import { useEffect, useRef } from "react";

import {
  storyChapterIds,
  useExperienceStore,
  type StoryChapterId,
} from "@/features/explore-building";
import { analytics } from "@/features/track-analytics";

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function StoryController() {
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const chapters = storyChapterIds
      .map((id) =>
        document.querySelector<HTMLElement>(
          `[data-story-chapter="${id}"]`,
        ),
      )
      .filter((chapter): chapter is HTMLElement => chapter !== null);

    if (chapters.length !== storyChapterIds.length) {
      return;
    }

    let frame = 0;
    let previousChapter: StoryChapterId | null = null;

    const update = () => {
      frame = 0;
      const viewportCenter = window.innerHeight * 0.5;
      const firstTop = chapters[0].getBoundingClientRect().top;
      const lastBottom = chapters.at(-1)?.getBoundingClientRect().bottom ?? 0;
      const range = Math.max(
        1,
        lastBottom - firstTop - window.innerHeight,
      );
      const progress = clamp(-firstTop / range);

      useExperienceStore.getState().setProgress(progress);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      let activeChapter: StoryChapterId = storyChapterIds[0];
      let closestDistance = Number.POSITIVE_INFINITY;

      chapters.forEach((chapter, index) => {
        const bounds = chapter.getBoundingClientRect();
        const distance = Math.abs(
          bounds.top + bounds.height * 0.5 - viewportCenter,
        );

        if (distance < closestDistance) {
          closestDistance = distance;
          activeChapter = storyChapterIds[index];
        }
      });

      if (activeChapter !== previousChapter) {
        previousChapter = activeChapter;
        useExperienceStore.getState().setActiveChapter(activeChapter);
        analytics.track({
          name: "story_chapter_viewed",
          eventVersion: 1,
          properties: { chapter: activeChapter },
        });
      }

    };

    const scheduleUpdate = () => {
      if (frame) {
        return;
      }

      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-30 h-px origin-left bg-accent"
      ref={progressRef}
      style={{ transform: "scaleX(0)" }}
    />
  );
}
