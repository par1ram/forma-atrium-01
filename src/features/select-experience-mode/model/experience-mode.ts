export const GRAPHICS_PREFERENCE_KEY = "forma:graphics:v1";

export type ExperienceMode = "high" | "low" | "fallback";
export type GraphicsPreference = "auto" | "low";

export interface CapabilitySnapshot {
  coarsePointer: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  reducedMotion: boolean;
  viewportWidth: number;
  webgl2: boolean;
}

export function selectExperienceMode(
  capabilities: CapabilitySnapshot,
  preference: GraphicsPreference = "auto",
): ExperienceMode {
  if (!capabilities.webgl2) {
    return "fallback";
  }

  if (preference === "low") {
    return "low";
  }

  const constrainedHardware =
    (capabilities.deviceMemory !== undefined &&
      capabilities.deviceMemory <= 4) ||
    (capabilities.hardwareConcurrency !== undefined &&
      capabilities.hardwareConcurrency <= 4);

  if (
    capabilities.coarsePointer ||
    capabilities.viewportWidth < 900 ||
    constrainedHardware
  ) {
    return "low";
  }

  return "high";
}

function supportsWebGL2() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}

export function readCapabilitySnapshot(): CapabilitySnapshot {
  const navigatorWithMemory = navigator as Navigator & {
    deviceMemory?: number;
  };

  return {
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
    deviceMemory: navigatorWithMemory.deviceMemory,
    hardwareConcurrency: navigator.hardwareConcurrency,
    reducedMotion: window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches,
    viewportWidth: window.innerWidth,
    webgl2: supportsWebGL2(),
  };
}

export function readGraphicsPreference(): GraphicsPreference {
  try {
    return localStorage.getItem(GRAPHICS_PREFERENCE_KEY) === "low"
      ? "low"
      : "auto";
  } catch {
    return "auto";
  }
}

export function writeGraphicsPreference(preference: GraphicsPreference) {
  try {
    localStorage.setItem(GRAPHICS_PREFERENCE_KEY, preference);
  } catch {
    // Storage is optional. The selected mode still applies to this session.
  }
}
