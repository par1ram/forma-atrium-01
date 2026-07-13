import { ContactShadows } from "@react-three/drei";

import { BuildingModel } from "@/entities/building/ui";
import { useExperienceStore } from "@/features/explore-building";
import type { ExperienceMode } from "@/features/select-experience-mode";

import { CameraRig } from "./camera-rig";
import { LightingRig } from "./lighting-rig";
import { AtmosphereBackdrop } from "./atmosphere-backdrop";

const stableFacadeSettings = {
  color: "#aaa394",
  metalness: 0,
  roughness: 0.88,
} as const;

const stableGlazingSettings = {
  color: "#29414d",
  opacity: 0.78,
  roughness: 0.2,
} as const;

const stableInteriorIntensity = 0.72;

interface HeroSceneProps {
  onReady: () => void;
  quality: Exclude<ExperienceMode, "fallback">;
}

export function HeroScene({ onReady, quality }: HeroSceneProps) {
  const highQuality = quality === "high";
  const activeHotspot = useExperienceStore(
    (state) => state.activeHotspot,
  );
  const activeChapter = useExperienceStore(
    (state) => state.activeChapter,
  );
  const reducedMotion = useExperienceStore(
    (state) => state.reducedMotion,
  );

  return (
    <>
      <color args={["#070a0e"]} attach="background" />
      <fog
        args={["#0b1118", highQuality ? 28 : 32, highQuality ? 74 : 82]}
        attach="fog"
      />
      <AtmosphereBackdrop />
      <mesh
        position={[0, -0.48, 0]}
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[70, highQuality ? 64 : 32]} />
        <meshStandardMaterial color="#0b0e0d" roughness={1} />
      </mesh>
      <CameraRig quality={quality} />
      <LightingRig quality={quality} />
      <ContactShadows
        blur={2.3}
        color="#020303"
        far={18}
        frames={highQuality ? 48 : 1}
        opacity={0.78}
        position={[0, -0.42, 0]}
        resolution={highQuality ? 512 : 256}
        scale={44}
      />
      <BuildingModel
        activeHotspot={activeHotspot}
        arrival={activeChapter === "arrival"}
        facadeSettings={stableFacadeSettings}
        glazingSettings={stableGlazingSettings}
        interiorIntensity={stableInteriorIntensity}
        onReady={onReady}
        quality={highQuality ? "desktop" : "mobile"}
        reducedMotion={reducedMotion}
      />
    </>
  );
}
