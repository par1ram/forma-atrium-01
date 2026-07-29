import { PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { useExperienceStore } from "@/features/explore-building";

const keyframes = [
  { position: [17.5, 7.2, 23.5], target: [3.2, 2.2, 0] },
  { position: [12.8, 3.1, 16.8], target: [3.2, 2.45, 0] },
  { position: [7.2, 3.35, 10.2], target: [0.6, 2.75, 1] },
  { position: [14.8, 4.4, 12.5], target: [4.3, 2.4, -0.8] },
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

export function CameraRig() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const reducedMotion = useExperienceStore(
    (state) => state.reducedMotion,
  );
  const invalidate = useThree((state) => state.invalidate);
  const initialPosition = keyframes[0].position;
  const initialTarget = useMemo(
    () => new THREE.Vector3(...keyframes[0].target),
    [],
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
          state.progress !== previousState.progress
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
    } else {
      desiredPosition.current.x += state.pointer.x * 0.45;
      desiredPosition.current.y += state.pointer.y * 0.22;
      camera.position.lerp(
        desiredPosition.current,
        1 - Math.exp(-delta * 5),
      );
    }

    camera.lookAt(desiredTarget.current);
  });

  return (
    <>
      <PerspectiveCamera
        far={80}
        fov={34}
        makeDefault
        near={0.1}
        position={[...initialPosition]}
        ref={cameraRef}
        rotation={initialRotation}
      />
    </>
  );
}
