"use client";

import { useMemo } from "react";

import { calculateEstimate } from "@/entities/estimate";
import { useConfigurationStore } from "@/features/configure-building";
import type {
  LandingDictionary,
  SiteLocale,
} from "@/shared/config/i18n";
import {
  formatArea,
  formatCompactCurrency,
  formatMonths,
  formatPricingVersion,
} from "@/shared/lib/i18n";
import { ActionLink } from "@/shared/ui/action-control";

export function EstimateSummary({
  copy,
  locale,
}: {
  copy: LandingDictionary["estimate"];
  locale: SiteLocale;
}) {
  const configuration = useConfigurationStore(
    (state) => state.configuration,
  );
  const estimate = useMemo(
    () => calculateEstimate(configuration),
    [configuration],
  );

  return (
    <section
      aria-labelledby="estimate-title"
      className="screen-section relative z-[6] scroll-mt-20 overflow-hidden bg-transparent px-layout py-24 text-text sm:py-32"
      data-estimate-id={estimate.estimateId}
      id="estimate"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_72%_32%,rgba(184,121,67,0.14),transparent_26%),linear-gradient(180deg,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.94)_56%,rgba(0,0,0,0.78)_100%)]"
      />
      <div className="relative mx-auto grid max-w-site gap-8 lg:grid-cols-[0.72fr_1.55fr]">
        <div className="border border-text/12 bg-black/42 p-5 backdrop-blur-xl sm:p-6">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-text/48">
            {copy.eyebrow}
          </p>
          <p className="mt-10 font-mono text-[0.62rem] uppercase leading-6 tracking-[0.18em] text-text/38">
            {copy.description}
          </p>
          <p className="mt-8 font-mono text-[0.78rem] uppercase tracking-[0.2em] text-accent">
            {estimate.estimateId}
          </p>
        </div>
        <div className="border border-text/12 bg-black/58 p-5 shadow-[0_0_90px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-8">
          <h2
            className="text-balance text-[clamp(3.2rem,7vw,8.2rem)] font-light leading-[0.86] tracking-[-0.07em] tabular-nums"
            id="estimate-title"
          >
            {formatCompactCurrency(locale, estimate.low)}
            <span className="text-text/32"> — </span>
            {formatCompactCurrency(locale, estimate.high)}
          </h2>
          <dl className="mt-12 grid gap-px border border-text/12 bg-text/12 sm:grid-cols-3">
            <div className="bg-black/72 p-5">
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/42">
                {copy.area}
              </dt>
              <dd className="mt-3 text-2xl tabular-nums">
                {formatArea(locale, estimate.area)}
              </dd>
            </div>
            <div className="bg-black/72 p-5">
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/42">
                {copy.duration}
              </dt>
              <dd className="mt-3 text-2xl tabular-nums">
                {formatMonths(locale, estimate.durationMonths)}
              </dd>
            </div>
            <div className="bg-black/72 p-5">
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/42">
                {copy.version}
              </dt>
              <dd className="mt-3 text-2xl tabular-nums">
                {formatPricingVersion(locale, estimate.pricingVersion)}
              </dd>
            </div>
          </dl>
          <p className="mt-8 max-w-3xl text-pretty leading-7 text-text/58">
            {copy.disclaimer}
          </p>
          <div className="mt-8">
            <ActionLink
              className="!border-text !bg-text !text-ink hover:!border-text hover:!bg-transparent hover:!text-text"
              href="#lead"
              tone="light"
            >
              {copy.action}
            </ActionLink>
          </div>
        </div>
      </div>
    </section>
  );
}
