import { describe, expect, it } from "vitest";

import {
  selectExperienceMode,
  type CapabilitySnapshot,
} from "./experience-mode";

const desktopCapabilities: CapabilitySnapshot = {
  webgl2: true,
};

describe("selectExperienceMode", () => {
  it("selects maximum quality whenever WebGL2 is available", () => {
    expect(selectExperienceMode(desktopCapabilities)).toBe("high");
    expect(
      selectExperienceMode({
        webgl2: true,
      }),
    ).toBe("high");
  });

  it("falls back only when WebGL2 is unavailable", () => {
    expect(
      selectExperienceMode({
        ...desktopCapabilities,
        webgl2: false,
      }),
    ).toBe("fallback");
  });
});
