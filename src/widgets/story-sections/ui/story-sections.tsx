"use client";

import { useCallback } from "react";

import { buildingHotspots } from "@/entities/building/model";
import { useExperienceStore } from "@/features/explore-building";
import { HotspotPanel } from "@/features/inspect-hotspot";
import { analytics } from "@/features/track-analytics";

import { StoryController } from "./story-controller";

const chapters = [
  {
    id: "form",
    number: "02",
    eyebrow: "Spatial composition",
    title: "Тяжёлый объём парит над прозрачным жилым уровнем.",
    body: "Консоль длиной 6,8 метра формирует вход, глубокую тень и защищённую террасу. Дом раскрывается внутрь — к саду и воде.",
    align: "left",
  },
  {
    id: "detail",
    number: "03",
    eyebrow: "Material intelligence",
    title: "Камень, стекло и дерево меняются вместе со светом.",
    body: "Подойдите ближе. Пять точек раскрывают конструкцию, внутренний сад, панорамное остекление и климатический контур.",
    align: "right",
  },
  {
    id: "personalize",
    number: "04",
    eyebrow: "Personal configuration",
    title: "Меняйте характер дома, не разрушая его архитектуру.",
    body: "Выберите материал оболочки, сценарий остекления и глубину комплектации. Расчёт, URL и заявка обновятся одновременно.",
    align: "left",
  },
] as const;

export function StorySections() {
  const activeChapter = useExperienceStore((state) => state.activeChapter);
  const activeHotspot = useExperienceStore((state) => state.activeHotspot);
  const setActiveHotspot = useExperienceStore(
    (state) => state.setActiveHotspot,
  );
  const closeHotspot = useCallback(
    () => setActiveHotspot(null),
    [setActiveHotspot],
  );

  return (
    <div className="relative z-[5] text-text">
      <StoryController />
      {chapters.map((chapter) => (
        <section
          aria-labelledby={`${chapter.id}-title`}
          className="screen-section relative flex min-h-[110svh] items-center overflow-hidden px-layout py-28 sm:py-32"
          data-story-chapter={chapter.id}
          id={chapter.id === "form" ? "project" : chapter.id}
          key={chapter.id}
        >
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              chapter.align === "right"
                ? "bg-[linear-gradient(270deg,rgba(4,7,10,0.9)_0%,rgba(4,7,10,0.48)_34%,transparent_68%)]"
                : "bg-[linear-gradient(90deg,rgba(4,7,10,0.9)_0%,rgba(4,7,10,0.48)_34%,transparent_68%)]"
            } max-sm:bg-[linear-gradient(180deg,rgba(4,6,8,0.26)_0%,rgba(4,6,8,0.58)_52%,rgba(4,6,8,0.96)_100%)]`}
          />
          <span
            aria-hidden="true"
            className={`absolute top-[22%] font-mono text-[clamp(7rem,18vw,17rem)] leading-none tracking-[-0.09em] text-transparent [-webkit-text-stroke:1px_rgba(240,236,227,0.07)] ${
              chapter.align === "right" ? "left-layout" : "right-layout"
            }`}
          >
            {chapter.number}
          </span>
          <div
            className={`relative mx-auto grid w-full max-w-site gap-12 ${
              chapter.align === "right"
                ? "lg:grid-cols-[1.1fr_0.9fr]"
                : "lg:grid-cols-[0.9fr_1.1fr]"
            }`}
          >
            <div
              className={`max-w-2xl ${
                chapter.align === "right"
                  ? "lg:col-start-2"
                  : "lg:col-start-1"
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="font-mono text-[0.62rem] text-accent">
                  {chapter.number}
                </span>
                <span className="h-px w-10 bg-text/30" />
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-text/55">
                  {chapter.eyebrow}
                </p>
              </div>
              <h2
                className="mt-7 text-balance text-[clamp(2.35rem,3.9vw,4.5rem)] font-light leading-[0.96] tracking-[-0.052em]"
                id={`${chapter.id}-title`}
              >
                {chapter.title}
              </h2>
              <p className="mt-7 max-w-lg text-pretty text-base leading-8 text-text/66 sm:text-lg">
                {chapter.body}
              </p>
              <p className="mt-10 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-text/42">
                {activeChapter === chapter.id
                  ? "Текущая глава"
                  : "Прокрутите для перехода"}
              </p>
            </div>

            {chapter.id === "detail" ? (
              <div className="self-end lg:col-start-1 lg:row-start-1">
                <p className="mb-4 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/55">
                  Точки интереса
                </p>
                <div className="grid">
                  {buildingHotspots.map((hotspot, index) => (
                    <button
                      aria-label={`Открыть: ${hotspot.title}`}
                      className="group grid min-h-16 grid-cols-[2.5rem_1fr_auto] items-center gap-4 border-t border-text/18 py-3 text-left text-sm transition-colors duration-200 hover:border-text/45 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text"
                      data-hotspot-trigger={hotspot.id}
                      key={hotspot.id}
                      onClick={() => {
                        setActiveHotspot(hotspot.id);
                        analytics.track({
                          name: "hotspot_opened",
                          eventVersion: 1,
                          properties: { hotspot: hotspot.id },
                        });
                      }}
                      type="button"
                    >
                      <span className="font-mono text-[0.58rem] text-text/38 transition-colors group-hover:text-accent">
                        0{index + 1}
                      </span>
                      <span>{hotspot.title}</span>
                      <span className="h-px w-8 origin-right bg-text/22 transition-transform duration-300 group-hover:scale-x-150 group-hover:bg-text/55" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

          </div>
        </section>
      ))}
      <HotspotPanel
        activeHotspot={activeHotspot}
        onClose={closeHotspot}
      />
    </div>
  );
}
