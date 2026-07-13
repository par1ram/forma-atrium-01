"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

function createSeededRandom(seedStart: number) {
  let seed = seedStart;

  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function paintTextureStars(
  context: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
) {
  const random = createSeededRandom(149);

  for (let index = 0; index < 320; index += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height * 0.58;
    const radius = 0.2 + random() * 0.42;
    const opacity = 0.28 + random() * 0.42;

    context.beginPath();
    context.fillStyle = `rgba(232, 240, 255, ${opacity})`;
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  for (let index = 0; index < 14; index += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height * 0.48;
    const radius = 0.46 + random() * 0.5;
    const glow = context.createRadialGradient(x, y, 0, x, y, radius * 4.4);

    glow.addColorStop(0, "rgba(244, 248, 255, 0.52)");
    glow.addColorStop(0.3, "rgba(210, 226, 245, 0.16)");
    glow.addColorStop(1, "rgba(210, 226, 245, 0)");
    context.fillStyle = glow;
    context.fillRect(
      x - radius * 4.4,
      y - radius * 4.4,
      radius * 8.8,
      radius * 8.8,
    );
  }
}

export function AtmosphereBackdrop() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const context = canvas.getContext("2d");

    if (!context) {
      return new THREE.CanvasTexture(canvas);
    }

    const sky = context.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, "#070b10");
    sky.addColorStop(0.42, "#0c131c");
    sky.addColorStop(0.72, "#172431");
    sky.addColorStop(0.88, "#10161c");
    sky.addColorStop(1, "#070a0d");
    context.fillStyle = sky;
    context.fillRect(0, 0, canvas.width, canvas.height);

    const dusk = context.createRadialGradient(
      canvas.width * 0.74,
      canvas.height * 0.68,
      0,
      canvas.width * 0.74,
      canvas.height * 0.68,
      canvas.width * 0.34,
    );
    dusk.addColorStop(0, "rgba(104, 139, 166, 0.16)");
    dusk.addColorStop(0.22, "rgba(76, 105, 132, 0.1)");
    dusk.addColorStop(0.56, "rgba(43, 62, 82, 0.04)");
    dusk.addColorStop(1, "rgba(5, 9, 16, 0)");
    context.fillStyle = dusk;
    context.fillRect(0, 0, canvas.width, canvas.height);

    paintTextureStars(context, canvas);

    const haze = context.createLinearGradient(0, 300, 0, 430);
    haze.addColorStop(0, "rgba(190, 204, 214, 0)");
    haze.addColorStop(0.58, "rgba(190, 204, 214, 0.07)");
    haze.addColorStop(1, "rgba(190, 204, 214, 0)");
    context.fillStyle = haze;
    context.fillRect(0, 280, canvas.width, 180);

    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    result.minFilter = THREE.LinearFilter;
    result.magFilter = THREE.LinearFilter;
    result.needsUpdate = true;
    return result;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <primitive attach="background" object={texture} />
  );
}
