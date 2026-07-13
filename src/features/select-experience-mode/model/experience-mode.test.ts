import { describe, expect, it } from "vitest";

import {
  selectExperienceMode,
  type CapabilitySnapshot,
} from "./experience-mode";

const desktopCapabilities: CapabilitySnapshot = {
  coarsePointer: false,
  deviceMemory: 8,
  hardwareConcurrency: 8,
  reducedMotion: false,
  viewportWidth: 1440,
  webgl2: true,
};

describe("selectExperienceMode", () => {
  it("selects high quality for capable desktops", () => {
    expect(selectExperienceMode(desktopCapabilities)).toBe("high");
  });

  it("selects low quality for constrained devices", () => {
    expect(
      selectExperienceMode({
        ...desktopCapabilities,
        coarsePointer: true,
        viewportWidth: 390,
      }),
    ).toBe("low");
  });

  it("honors the manual low preference", () => {
    expect(selectExperienceMode(desktopCapabilities, "low")).toBe("low");
  });

  it("keeps 3D for reduced motion and falls back without WebGL2", () => {
    expect(
      selectExperienceMode({
        ...desktopCapabilities,
        reducedMotion: true,
      }),
    ).toBe("high");
    expect(
      selectExperienceMode({
        ...desktopCapabilities,
        webgl2: false,
      }),
    ).toBe("fallback");
  });
});
