import { ContactShadows } from "@react-three/drei";

import { BuildingModel } from "@/entities/building/ui";
import { useExperienceStore } from "@/features/explore-building";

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
}

export function HeroScene({ onReady }: HeroSceneProps) {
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
        args={["#0b1118", 28, 74]}
        attach="fog"
      />
      <AtmosphereBackdrop />
      <mesh
        position={[0, -0.48, 0]}
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[70, 96]} />
        <meshStandardMaterial color="#0b0e0d" roughness={1} />
      </mesh>
      <CameraRig />
      <LightingRig />
      <ContactShadows
        blur={2.3}
        color="#020303"
        far={18}
        frames={120}
        opacity={0.78}
        position={[0, -0.42, 0]}
        resolution={1024}
        scale={44}
      />
      <BuildingModel
        activeHotspot={activeHotspot}
        arrival={activeChapter === "arrival"}
        facadeSettings={stableFacadeSettings}
        glazingSettings={stableGlazingSettings}
        interiorIntensity={stableInteriorIntensity}
        onReady={onReady}
        reducedMotion={reducedMotion}
      />
    </>
  );
}
