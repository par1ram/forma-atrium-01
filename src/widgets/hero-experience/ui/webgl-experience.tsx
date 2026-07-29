"use client";

import { useProgress } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect } from "react";

import { HeroScene } from "./scene/hero-scene";

interface WebGLExperienceProps {
  onFailure: () => void;
  onProgress: (progress: number) => void;
  onReady: () => void;
}

function LoadingProgress({
  onProgress,
}: Pick<WebGLExperienceProps, "onProgress">) {
  const progress = useProgress((state) => state.progress);

  useEffect(() => {
    onProgress(progress);
  }, [onProgress, progress]);

  return null;
}

function ContextLifecycle({
  onFailure,
}: Pick<WebGLExperienceProps, "onFailure">) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = gl.domElement;
    const handleContextLoss = (event: Event) => {
      event.preventDefault();
      onFailure();
    };

    canvas.addEventListener("webglcontextlost", handleContextLoss);

    return () => {
      canvas.removeEventListener("webglcontextlost", handleContextLoss);
    };
  }, [gl, onFailure]);

  return null;
}

export function WebGLExperience({
  onFailure,
  onProgress,
  onReady,
}: WebGLExperienceProps) {
  return (
    <Canvas
      aria-hidden="true"
      className="pointer-events-auto"
      camera={{ fov: 36, far: 80, near: 0.1 }}
      dpr={[1, 4]}
      fallback={null}
      frameloop="always"
      gl={{
        alpha: false,
        antialias: true,
        powerPreference: "high-performance",
        precision: "highp",
        preserveDrawingBuffer: false,
      }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.02;
      }}
      shadows="soft"
    >
      <ContextLifecycle onFailure={onFailure} />
      <Suspense fallback={<LoadingProgress onProgress={onProgress} />}>
        <HeroScene onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
