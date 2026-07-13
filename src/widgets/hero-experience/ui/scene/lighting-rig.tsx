import { Environment, Lightformer } from "@react-three/drei";

import type { ExperienceMode } from "@/features/select-experience-mode";

interface LightingRigProps {
  quality: Exclude<ExperienceMode, "fallback">;
}

export function LightingRig({ quality }: LightingRigProps) {
  const highQuality = quality === "high";

  return (
    <>
      <Environment resolution={highQuality ? 128 : 64}>
        <Lightformer
          color="#b9c7d2"
          form="rect"
          intensity={highQuality ? 2.9 : 3.1}
          position={[-13, 8, 10]}
          rotation={[0.1, -0.82, 0]}
          scale={[16, 4, 1]}
        />
        <Lightformer
          color="#3c5a7c"
          form="rect"
          intensity={highQuality ? 1.65 : 1.9}
          position={[12, 8, -11]}
          rotation={[0, 2.35, 0]}
          scale={[12, 8, 1]}
        />
        <Lightformer
          color="#b87943"
          form="ring"
          intensity={highQuality ? 1.05 : 0.72}
          position={[-4, 3, -10]}
          rotation={[0, 0.1, 0]}
          scale={5}
        />
      </Environment>
      <ambientLight color="#65798c" intensity={highQuality ? 0.16 : 0.22} />
      <hemisphereLight
        color="#6780a2"
        groundColor="#120d09"
        intensity={highQuality ? 0.58 : 0.74}
      />
      <directionalLight
        castShadow={highQuality}
        color="#c2ced7"
        intensity={highQuality ? 1.22 : 1.68}
        position={[-14, 11, 10]}
        shadow-bias={-0.00015}
        shadow-normalBias={0.025}
        shadow-camera-bottom={-11}
        shadow-camera-far={45}
        shadow-camera-left={-15}
        shadow-camera-near={1}
        shadow-camera-right={15}
        shadow-camera-top={11}
        shadow-mapSize={highQuality ? [1024, 1024] : [512, 512]}
      />
      <directionalLight
        color="#466184"
        intensity={highQuality ? 0.58 : 0.78}
        position={[14, 9, -12]}
      />
      <directionalLight
        color="#87a8c9"
        intensity={highQuality ? 0.76 : 0.96}
        position={[8, 7, 18]}
      />
      <pointLight
        color="#db8b4f"
        decay={2}
        distance={16}
        intensity={highQuality ? 22 : 13}
        position={[3.4, 2.7, 2.4]}
      />
      <pointLight
        color="#f0b06d"
        decay={2}
        distance={12}
        intensity={highQuality ? 15 : 9}
        position={[6.7, 2.3, 0.8]}
      />
    </>
  );
}
