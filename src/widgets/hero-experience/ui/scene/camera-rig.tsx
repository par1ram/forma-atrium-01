import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { useExperienceStore } from "@/features/explore-building";
import type { ExperienceMode } from "@/features/select-experience-mode";

interface CameraRigProps {
  quality: Exclude<ExperienceMode, "fallback">;
}

const highKeyframes = [
  { position: [17.5, 7.2, 23.5], target: [3.2, 2.2, 0] },
  { position: [12.8, 3.1, 16.8], target: [3.2, 2.45, 0] },
  { position: [7.2, 3.35, 10.2], target: [0.6, 2.75, 1] },
  { position: [14.8, 4.4, 12.5], target: [4.3, 2.4, -0.8] },
] as const;

const lowKeyframes = [
  { position: [28, 8.2, 35], target: [3.2, 1.75, 0] },
  { position: [22, 5.4, 28], target: [3.1, 2.2, 0] },
  { position: [16, 4.8, 20], target: [0.8, 2.55, 0.9] },
  { position: [24, 6.4, 27], target: [4, 2.1, -0.6] },
] as const;

function getCameraRotation(
  position: [number, number, number],
  target: THREE.Vector3,
): [number, number, number] {
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(...position);
  camera.lookAt(target);

  return [camera.rotation.x, camera.rotation.y, camera.rotation.z];
}

export function CameraRig({ quality }: CameraRigProps) {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const highQuality = quality === "high";
  const exploreMode = useExperienceStore((state) => state.exploreMode);
  const reducedMotion = useExperienceStore(
    (state) => state.reducedMotion,
  );
  const invalidate = useThree((state) => state.invalidate);
  const keyframes = highQuality ? highKeyframes : lowKeyframes;
  const initialPosition = keyframes[0].position;
  const initialTarget = useMemo(
    () => new THREE.Vector3(...keyframes[0].target),
    [keyframes],
  );
  const initialRotation = useMemo(
    () => getCameraRotation([...initialPosition], initialTarget),
    [initialPosition, initialTarget],
  );
  const desiredPosition = useRef(new THREE.Vector3(...initialPosition));
  const desiredTarget = useRef(initialTarget.clone());
  const nextPosition = useRef(new THREE.Vector3());
  const nextTarget = useRef(new THREE.Vector3());

  useEffect(
    () =>
      useExperienceStore.subscribe((state, previousState) => {
        if (
          state.progress !== previousState.progress ||
          state.exploreMode !== previousState.exploreMode
        ) {
          invalidate();
        }
      }),
    [invalidate],
  );

  useFrame((state, delta) => {
    const camera = cameraRef.current;

    if (!camera) {
      return;
    }

    if (exploreMode) {
      return;
    }

    const progress = useExperienceStore.getState().progress;
    const scaledProgress = progress * (keyframes.length - 1);
    const frameIndex = Math.min(
      keyframes.length - 2,
      Math.floor(scaledProgress),
    );
    const rawLocalProgress = scaledProgress - frameIndex;
    const localProgress =
      rawLocalProgress * rawLocalProgress * (3 - 2 * rawLocalProgress);
    const currentFrame = keyframes[frameIndex];
    const nextFrame = keyframes[frameIndex + 1];

    desiredPosition.current
      .fromArray(currentFrame.position)
      .lerp(
        nextPosition.current.fromArray(nextFrame.position),
        localProgress,
      );
    desiredTarget.current
      .fromArray(currentFrame.target)
      .lerp(
        nextTarget.current.fromArray(nextFrame.target),
        localProgress,
      );

    if (reducedMotion) {
      camera.position.copy(desiredPosition.current);
    } else if (highQuality) {
      desiredPosition.current.x += state.pointer.x * 0.45;
      desiredPosition.current.y += state.pointer.y * 0.22;
      camera.position.lerp(
        desiredPosition.current,
        1 - Math.exp(-delta * 5),
      );
    } else {
      camera.position.copy(desiredPosition.current);
    }

    camera.lookAt(desiredTarget.current);
  });

  return (
    <>
      <PerspectiveCamera
        far={80}
        fov={highQuality ? 34 : 42}
        makeDefault
        near={0.1}
        position={[...initialPosition]}
        ref={cameraRef}
        rotation={initialRotation}
      />
      <OrbitControls
        dampingFactor={0.08}
        enableDamping={!reducedMotion}
        enablePan={false}
        enabled={exploreMode && !reducedMotion}
        enableZoom
        makeDefault
        maxAzimuthAngle={0.96}
        maxDistance={highQuality ? 16 : 30}
        maxPolarAngle={1.54}
        minAzimuthAngle={0.28}
        minDistance={highQuality ? 8 : 18}
        minPolarAngle={1.24}
        rotateSpeed={0.36}
        target={[0.6, 2.75, 1]}
        zoomSpeed={0.45}
      />
    </>
  );
}
