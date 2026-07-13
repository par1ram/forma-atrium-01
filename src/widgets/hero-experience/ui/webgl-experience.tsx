"use client";

import { useProgress } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect } from "react";

import type { ExperienceMode } from "@/features/select-experience-mode";

import { HeroScene } from "./scene/hero-scene";

interface WebGLExperienceProps {
  onFailure: () => void;
  onProgress: (progress: number) => void;
  onReady: () => void;
  quality: Exclude<ExperienceMode, "fallback">;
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
  quality,
}: WebGLExperienceProps) {
  const highQuality = quality === "high";

  return (
    <Canvas
      aria-hidden="true"
      className="pointer-events-auto"
      camera={{ fov: highQuality ? 36 : 40, far: 80, near: 0.1 }}
      dpr={highQuality ? [1, 1.75] : [0.75, 1]}
      fallback={null}
      frameloop="always"
      gl={{
        alpha: false,
        antialias: highQuality,
        powerPreference: highQuality ? "high-performance" : "low-power",
        preserveDrawingBuffer: false,
      }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = highQuality ? 1.02 : 1.12;
      }}
      shadows={highQuality ? "percentage" : false}
    >
      <ContextLifecycle onFailure={onFailure} />
      <Suspense fallback={<LoadingProgress onProgress={onProgress} />}>
        <HeroScene onReady={onReady} quality={quality} />
      </Suspense>
    </Canvas>
  );
}
