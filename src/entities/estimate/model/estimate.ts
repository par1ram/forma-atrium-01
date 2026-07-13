export const pricingVersion = "2026-06-01";

import type { EstimateResult } from "./estimate.schema";

interface EstimateConfiguration {
  facade:
    | "light-limestone"
    | "charred-timber"
    | "graphite-metal";
  glazing: "standard" | "panoramic" | "solar-control";
  package: "shell" | "comfort" | "signature";
}

const basePrice = 2_800_000;
const facadeCoefficients = {
  "light-limestone": 1,
  "charred-timber": 1.08,
  "graphite-metal": 1.13,
} as const;
const glazingCoefficients = {
  standard: 1,
  panoramic: 1.12,
  "solar-control": 1.18,
} as const;
const packageCoefficients = {
  shell: 0.82,
  comfort: 1,
  signature: 1.28,
} as const;
const durationMonths = {
  shell: 18,
  comfort: 22,
  signature: 28,
} as const;

function createEstimateId(configuration: EstimateConfiguration) {
  const facade = configuration.facade
    .split("-")
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const glazing = configuration.glazing.slice(0, 3).toUpperCase();
  const packageCode = configuration.package.slice(0, 3).toUpperCase();

  return `A01-${facade}-${glazing}-${packageCode}`;
}

export function calculateEstimate(
  configuration: EstimateConfiguration,
): EstimateResult {
  const midpoint =
    basePrice *
    facadeCoefficients[configuration.facade] *
    glazingCoefficients[configuration.glazing] *
    packageCoefficients[configuration.package];
  const low = Math.round((midpoint * 0.92) / 10_000) * 10_000;
  const high = Math.round((midpoint * 1.08) / 10_000) * 10_000;

  return {
    area: 780,
    currency: "EUR",
    durationMonths: durationMonths[configuration.package],
    estimateId: createEstimateId(configuration),
    high,
    low,
    pricingVersion,
  };
}
