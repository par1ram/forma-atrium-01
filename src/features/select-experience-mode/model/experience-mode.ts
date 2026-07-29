export type ExperienceMode = "high" | "fallback";

export interface CapabilitySnapshot {
  webgl2: boolean;
}

export function selectExperienceMode(
  capabilities: CapabilitySnapshot,
): ExperienceMode {
  return capabilities.webgl2 ? "high" : "fallback";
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
  return {
    webgl2: supportsWebGL2(),
  };
}
