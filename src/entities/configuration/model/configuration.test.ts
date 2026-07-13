import { describe, expect, it } from "vitest";

import {
  configurationFromSearchParams,
  configurationToSearchParams,
  defaultConfiguration,
  normalizeConfiguration,
  parseConfiguration,
} from "./configuration";

describe("configuration", () => {
  it("uses defaults for invalid input", () => {
    expect(parseConfiguration({ facade: "unknown" })).toEqual(
      defaultConfiguration,
    );
  });

  it("normalizes the unsupported Shell + Panoramic combination", () => {
    expect(
      normalizeConfiguration({
        facade: "light-limestone",
        glazing: "panoramic",
        package: "shell",
      }),
    ).toEqual({
      facade: "light-limestone",
      glazing: "standard",
      package: "shell",
    });
  });

  it("round-trips through URL parameters", () => {
    const params = configurationToSearchParams({
      facade: "graphite-metal",
      glazing: "solar-control",
      package: "signature",
    });

    expect(configurationFromSearchParams(params)).toEqual({
      facade: "graphite-metal",
      glazing: "solar-control",
      package: "signature",
    });
  });
});
