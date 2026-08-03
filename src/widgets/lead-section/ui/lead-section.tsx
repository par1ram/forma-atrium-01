"use client";

import { useCallback, useMemo } from "react";

import { calculateEstimate } from "@/entities/estimate";
import { useConfigurationStore } from "@/features/configure-building";
import {
  LeadForm,
  type LeadFormEvent,
} from "@/features/submit-lead";
import { analytics } from "@/features/track-analytics";
import type {
  LandingDictionary,
  SiteLocale,
} from "@/shared/config/i18n";

export function LeadSection({
  copy,
  locale,
}: {
  copy: Pick<
    LandingDictionary,
    "api" | "leadForm" | "leadSection" | "validation"
  >;
  locale: SiteLocale;
}) {
  const configuration = useConfigurationStore(
    (state) => state.configuration,
  );
  const estimate = useMemo(
    () => calculateEstimate(configuration),
    [configuration],
  );
  const handleLeadEvent = useCallback((event: LeadFormEvent) => {
    analytics.track({ eventVersion: 1, ...event });
  }, []);

  return (
    <section
      aria-labelledby="lead-title"
      className="screen-section relative z-[6] flex min-h-[100svh] scroll-mt-20 items-center overflow-hidden bg-black px-layout py-14 text-text sm:py-16"
      id="lead"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_74%_24%,rgba(184,121,67,0.13),transparent_24%),radial-gradient(circle_at_8%_74%,rgba(120,150,180,0.1),transparent_30%),linear-gradient(180deg,rgba(0,0,0,0.96),rgba(0,0,0,0.9))]"
      />
      <div className="relative mx-auto grid w-full max-w-site gap-5 lg:grid-cols-[0.58fr_1.42fr]">
        <div className="border border-text/12 bg-text/[0.025] p-4 backdrop-blur-xl sm:p-5">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-text/48">
            {copy.leadSection.eyebrow}
          </p>
          <dl className="mt-6 grid gap-4 text-sm text-text/52">
            <div className="border-t border-text/12 pt-4">
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/36">
                {copy.leadSection.formatLabel}
              </dt>
              <dd className="mt-2 text-sm text-text">
                {copy.leadSection.formatValue}
              </dd>
            </div>
            <div className="border-t border-text/12 pt-4">
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/36">
                {copy.leadSection.firstStepLabel}
              </dt>
              <dd className="mt-2 text-sm text-text">
                {copy.leadSection.firstStepValue}
              </dd>
            </div>
            <div className="border-t border-text/12 pt-4">
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/36">
                {copy.leadSection.estimateLabel}
              </dt>
              <dd className="mt-2 text-sm text-text">
                {copy.leadSection.estimateLabel} {estimate.estimateId}
              </dd>
            </div>
          </dl>
        </div>
        <div className="border border-text/12 bg-black/54 p-5 shadow-[0_0_90px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-6">
          <h2
            className="max-w-5xl text-balance text-[clamp(2.4rem,4.8vw,5.4rem)] font-light leading-[0.9] tracking-[-0.06em]"
            id="lead-title"
          >
            {copy.leadSection.title}
          </h2>
          <p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-text/62">
            {copy.leadSection.description}
          </p>
          <div className="mt-8">
            <LeadForm
              configuration={configuration}
              copy={copy.leadForm}
              estimateId={estimate.estimateId}
              locale={locale}
              onEvent={handleLeadEvent}
              unreadableResponse={copy.api.unreadableResponse}
              validationCopy={copy.validation}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
