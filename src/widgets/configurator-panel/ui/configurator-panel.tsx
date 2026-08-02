"use client";

import { useMemo } from "react";

import {
  configurationOptions,
  defaultConfiguration,
} from "@/entities/configuration";
import { calculateEstimate } from "@/entities/estimate";
import { useConfigurationStore } from "@/features/configure-building";
import { analytics } from "@/features/track-analytics";
import type {
  LandingDictionary,
  SiteLocale,
} from "@/shared/config/i18n";
import {
  formatArea,
  formatCompactCurrency,
  formatMonths,
} from "@/shared/lib/i18n";
import { ActionLink } from "@/shared/ui/action-control";

export function ConfiguratorPanel({
  copy,
  locale,
}: {
  copy: LandingDictionary["configurator"];
  locale: SiteLocale;
}) {
  const configuration = useConfigurationStore(
    (state) => state.configuration,
  );
  const reset = useConfigurationStore((state) => state.reset);
  const setFacade = useConfigurationStore((state) => state.setFacade);
  const setGlazing = useConfigurationStore((state) => state.setGlazing);
  const setPackage = useConfigurationStore((state) => state.setPackage);
  const estimate = useMemo(
    () => calculateEstimate(configuration),
    [configuration],
  );
  const selectedLabels = [
    copy.options.facade[configuration.facade].label,
    copy.options.glazing[configuration.glazing].label,
    copy.options.package[configuration.package].label,
  ].filter(Boolean);

  const trackSelection = (group: string, value: string) => {
    analytics.track({
      name: "config_option_selected",
      eventVersion: 1,
      properties: { group, value },
    });
  };

  return (
    <section
      aria-labelledby="configurator-title"
      className="screen-section relative z-[6] min-h-[100svh] scroll-mt-20 overflow-hidden bg-transparent px-layout py-14 text-text sm:py-16"
      id="configurator"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_78%_28%,rgba(184,121,67,0.18),transparent_28%),radial-gradient(circle_at_18%_74%,rgba(120,150,180,0.12),transparent_30%),linear-gradient(180deg,rgba(0,0,0,0.18)_0%,rgba(0,0,0,0.58)_22%,rgba(0,0,0,0.26)_58%,rgba(0,0,0,0.72)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-layout top-0 w-px bg-text/10"
      />
      <div className="relative mx-auto max-w-site">
        <div className="relative grid gap-5 border border-text/12 bg-black/42 p-4 shadow-[0_0_80px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-5 lg:grid-cols-[0.62fr_1.38fr]">
          <div className="flex flex-col justify-between gap-5 border-b border-text/12 pb-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-text/45">
              {copy.eyebrow}
            </p>
            <div>
              <p className="font-mono text-[0.58rem] uppercase leading-6 tracking-[0.16em] text-text/44">
                {copy.currentBuild}
              </p>
              <p className="mt-1.5 max-w-xs text-pretty font-mono text-[0.62rem] uppercase leading-5 tracking-[0.16em] text-text">
                {selectedLabels.join(" · ")}
              </p>
            </div>
          </div>
          <div>
            <h2
              className="max-w-5xl text-balance text-[clamp(2.4rem,4.8vw,5.4rem)] font-light leading-[0.9] tracking-[-0.06em]"
              id="configurator-title"
            >
              {copy.titleBeforeBreak}
              <br className="hidden sm:block" /> {copy.titleAfterBreak}
            </h2>
            <p className="mt-4 max-w-3xl text-pretty text-base leading-7 text-text/62">
              {copy.description}
            </p>
          </div>
        </div>

        <div className="relative mt-4 grid gap-3 xl:grid-cols-[1fr_1fr_1fr_0.8fr]">
          <fieldset className="configurator-card border border-text/12 p-3 sm:p-4">
            <legend className="px-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/50">
              <span className="text-accent">01</span> / {copy.groups.facade}
            </legend>
            <div className="mt-4 grid gap-2">
              {configurationOptions.facade.map((option, index) => (
                <label
                  className="configurator-option group grid min-h-[5.75rem] cursor-pointer grid-cols-[1.25rem_1fr_auto] items-start gap-3 border border-text/12 p-3 transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-text/35 hover:bg-text/[0.045] has-checked:border-text/60 has-checked:bg-text/[0.075] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-text"
                  key={option.value}
                >
                  <input
                    checked={configuration.facade === option.value}
                    className="mt-1 size-4 accent-text"
                    name="facade"
                    onChange={() => {
                      setFacade(option.value);
                      trackSelection("facade", option.value);
                    }}
                    type="radio"
                    value={option.value}
                  />
                  <span>
                    <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-text/38">
                      0{index + 1}
                    </span>
                    <span className="mt-2 block text-[0.95rem] text-text">
                      {copy.options.facade[option.value].label}
                    </span>
                    <span className="mt-1.5 block text-xs leading-5 text-text/50">
                      {copy.options.facade[option.value].description}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="size-8 rounded-full border border-text/25 shadow-[0_0_0_5px_rgba(240,236,227,0.035)]"
                    style={{ backgroundColor: option.color }}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="configurator-card border border-text/12 p-3 sm:p-4">
            <legend className="px-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/50">
              <span className="text-accent">02</span> / {copy.groups.glazing}
            </legend>
            <div className="mt-4 grid gap-2">
              {configurationOptions.glazing.map((option, index) => {
                const disabled =
                  configuration.package === "shell" &&
                  option.value === "panoramic";

                return (
                  <label
                    className="configurator-option grid min-h-[5.75rem] cursor-pointer grid-cols-[1.25rem_1fr_auto] items-start gap-3 border border-text/12 p-3 transition-[background-color,border-color,opacity,transform] duration-200 hover:-translate-y-0.5 hover:border-text/35 hover:bg-text/[0.045] has-checked:border-text/60 has-checked:bg-text/[0.075] has-disabled:cursor-not-allowed has-disabled:opacity-35 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-text"
                    key={option.value}
                  >
                    <input
                      checked={configuration.glazing === option.value}
                      className="mt-1 size-4 accent-text"
                      disabled={disabled}
                      name="glazing"
                      onChange={() => {
                        setGlazing(option.value);
                        trackSelection("glazing", option.value);
                      }}
                      type="radio"
                      value={option.value}
                    />
                    <span>
                      <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-text/38">
                        0{index + 1}
                      </span>
                      <span className="mt-2 block text-[0.95rem] text-text">
                        {copy.options.glazing[option.value].label}
                      </span>
                      <span className="mt-1.5 block text-xs leading-5 text-text/50">
                        {disabled
                          ? copy.panoramicUnavailable
                          : copy.options.glazing[option.value].description}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="mt-1 h-8 w-px bg-text/18"
                    />
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="configurator-card border border-text/12 p-3 sm:p-4">
            <legend className="px-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/50">
              <span className="text-accent">03</span> / {copy.groups.package}
            </legend>
            <div className="mt-4 grid gap-2">
              {configurationOptions.package.map((option, index) => {
                const disabled =
                  configuration.glazing === "panoramic" &&
                  option.value === "shell";

                return (
                  <label
                    className="configurator-option grid min-h-[5.75rem] cursor-pointer grid-cols-[1.25rem_1fr_auto] items-start gap-3 border border-text/12 p-3 transition-[background-color,border-color,opacity,transform] duration-200 hover:-translate-y-0.5 hover:border-text/35 hover:bg-text/[0.045] has-checked:border-text/60 has-checked:bg-text/[0.075] has-disabled:cursor-not-allowed has-disabled:opacity-35 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-text"
                    key={option.value}
                  >
                    <input
                      checked={configuration.package === option.value}
                      className="mt-1 size-4 accent-text"
                      disabled={disabled}
                      name="package"
                      onChange={() => {
                        setPackage(option.value);
                        trackSelection("package", option.value);
                      }}
                      type="radio"
                      value={option.value}
                    />
                    <span>
                      <span className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-text/38">
                        0{index + 1}
                      </span>
                      <span className="mt-2 block text-[0.95rem] text-text">
                        {copy.options.package[option.value].label}
                      </span>
                      <span className="mt-1.5 block text-xs leading-5 text-text/50">
                        {disabled
                          ? copy.shellUnavailable
                          : copy.options.package[option.value].description}
                      </span>
                    </span>
                    <span className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-text/34">
                      P{index + 1}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <aside className="border border-text/12 bg-black/58 p-4 backdrop-blur-xl xl:sticky xl:top-24 xl:self-start">
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-text/42">
              {copy.dossier}
            </p>
            <p className="mt-5 font-mono text-[0.66rem] uppercase tracking-[0.18em] text-accent">
              ID / {estimate.estimateId}
            </p>
            <p className="mt-3 text-balance text-[clamp(1.7rem,2.5vw,3rem)] font-light leading-[0.92] tracking-[-0.055em] tabular-nums">
              {formatCompactCurrency(locale, estimate.low)}
              <span className="text-text/38"> — </span>
              {formatCompactCurrency(locale, estimate.high)}
            </p>
            <dl className="mt-5 grid gap-3 border-t border-text/12 pt-4">
              <div className="flex items-center justify-between gap-4">
                <dt className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-text/40">
                  {copy.area}
                </dt>
                <dd className="tabular-nums">
                  {formatArea(locale, estimate.area)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-text/40">
                  {copy.duration}
                </dt>
                <dd className="tabular-nums">
                  {formatMonths(locale, estimate.durationMonths)}
                </dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-col gap-2">
              <ActionLink
                className="w-full !border-text !bg-text !text-ink hover:!border-text hover:!bg-transparent hover:!text-text"
                href="#estimate"
                tone="light"
              >
                {copy.goToEstimate}
              </ActionLink>
              <button
                className="min-h-11 w-full rounded-full border border-text/18 px-5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-text/58 transition-[border-color,color,opacity] duration-200 hover:border-text/55 hover:text-text disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text"
                disabled={
                  configuration.facade === defaultConfiguration.facade &&
                  configuration.glazing === defaultConfiguration.glazing &&
                  configuration.package === defaultConfiguration.package
                }
                onClick={() => {
                  reset();
                  analytics.track({
                    name: "configuration_reset",
                    eventVersion: 1,
                    properties: { source: "configurator" },
                  });
                }}
                type="button"
              >
                {copy.reset}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
