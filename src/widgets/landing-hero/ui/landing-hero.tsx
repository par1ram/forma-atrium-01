import type { ReactNode } from "react";

import { ConfigurationTint } from "@/features/configure-building";
import { ActionLink } from "@/shared/ui/action-control";

interface LandingHeroProps {
  experience: ReactNode;
}

export function LandingHero({ experience }: LandingHeroProps) {
  return (
    <section
      aria-labelledby="hero-title"
      className="screen-section screen-section--first relative z-[3] isolate min-h-[100svh] overflow-hidden bg-transparent text-text"
      data-story-chapter="arrival"
      id="top"
    >
      {experience}
      <ConfigurationTint />

      <div
        aria-hidden="true"
        className="absolute inset-0 z-[4] bg-[radial-gradient(circle_at_58%_43%,transparent_22%,rgba(4,7,10,0.08)_58%,rgba(4,7,10,0.56)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[4] bg-[linear-gradient(180deg,rgba(4,7,10,0.16)_0%,transparent_26%,transparent_62%,rgba(4,7,10,0.8)_100%)]"
      />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-site flex-col px-layout pb-safe-bottom pt-24 sm:pt-32">
        <div className="grid flex-1 content-end gap-5 pb-[10vh] sm:gap-6 lg:pb-[12vh]">
          <p className="max-w-[14rem] font-mono text-[0.56rem] uppercase tracking-[0.22em] text-text/52 sm:max-w-none sm:text-[0.62rem] sm:tracking-[0.26em]">
            Private architecture · ATRIUM 01
          </p>
          <h1
            className="relative -ml-[0.035em] flex items-start whitespace-nowrap font-sans text-[clamp(3.2rem,14.5vw,4rem)] font-light leading-[0.82] tracking-[-0.065em] text-text md:text-[clamp(4rem,8.2vw,8rem)] md:leading-[0.78] md:tracking-[-0.075em]"
            id="hero-title"
          >
            <span>ATRIUM</span>
            <span className="ml-[0.1em] mt-[0.02em] font-mono text-[0.2em] font-normal tracking-[-0.04em] text-text/46">
              01
            </span>
          </h1>

          <div className="grid items-end gap-8 md:grid-cols-[minmax(0,31rem)_1fr]">
            <div>
              <p className="max-w-[22rem] text-pretty text-sm leading-7 text-text/64 sm:max-w-[30rem] sm:text-base">
                Дом выстроен вокруг тишины внутреннего сада. Пройдите
                архитектурный маршрут и соберите собственную версию проекта.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <ActionLink
                  data-analytics-event="hero_cta_clicked"
                  data-analytics-source="hero"
                  href="#project"
                  tone="light"
                >
                  Войти в проект
                  <span aria-hidden="true">↘</span>
                </ActionLink>
                <a
                  className="min-h-11 rounded-sm px-2 py-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-text/56 underline decoration-text/22 underline-offset-8 transition-[color,text-decoration-color] duration-200 hover:text-text hover:decoration-text/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text"
                  href="#approach"
                >
                  Логика бюро
                </a>
              </div>
            </div>
          </div>
          <p className="hidden font-mono text-[0.58rem] uppercase tracking-[0.18em] text-text/34 md:block">
            Scroll to enter
          </p>
        </div>
      </div>
    </section>
  );
}
