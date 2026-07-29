"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import * as THREE from "three";
import { type GLTFLoader, KTX2Loader } from "three-stdlib";

import { atriumModelPath } from "@/shared/config/three-assets";

import {
  buildingHotspots,
  type HotspotId,
} from "../model/hotspots";

interface BuildingModelProps {
  activeHotspot: HotspotId | null;
  arrival: boolean;
  facadeSettings: {
    color: string;
    metalness: number;
    roughness: number;
  };
  glazingSettings: {
    color: string;
    opacity: number;
    roughness: number;
  };
  interiorIntensity: number;
  onReady: () => void;
  reducedMotion: boolean;
}

const ktx2Loader = new KTX2Loader().setTranscoderPath("/basis/");
let ktx2SupportDetected = false;

function createGlassMaterial(source: THREE.MeshStandardMaterial) {
  const material = new THREE.MeshPhysicalMaterial({
    color: source.color,
    envMapIntensity: 1.15,
    ior: 1.45,
    map: source.map,
    metalness: source.metalness,
    normalMap: source.normalMap,
    opacity: source.opacity,
    roughness: Math.min(source.roughness, 0.18),
    thickness: 0.18,
    transmission: 0.18,
    transparent: true,
  });
  material.name = source.name;
  return material;
}

function createFacadeMaterial(
  source: THREE.MeshStandardMaterial,
) {
  const material = new THREE.MeshPhysicalMaterial({
    alphaMap: source.alphaMap,
    aoMap: source.aoMap,
    bumpMap: source.bumpMap,
    bumpScale: source.bumpScale,
    clearcoat: 0.07,
    clearcoatRoughness: 0.72,
    color: source.color,
    envMapIntensity: 0.96,
    map: source.map,
    metalness: source.metalness,
    normalMap: source.normalMap,
    normalScale: source.normalScale,
    roughness: source.roughness,
    roughnessMap: source.roughnessMap,
  });
  material.name = source.name;
  return material;
}

function createWaterMaterial(source: THREE.MeshStandardMaterial) {
  const material = new THREE.MeshPhysicalMaterial({
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    color: source.color,
    envMapIntensity: 1.35,
    map: source.map,
    metalness: 0.12,
    normalMap: source.normalMap,
    opacity: 0.82,
    roughness: 0.08,
    transparent: true,
  });
  material.name = source.name;
  return material;
}

function setMaximumTextureFiltering(
  material: THREE.Material,
  anisotropy: number,
) {
  if (!(material instanceof THREE.MeshStandardMaterial)) {
    return;
  }

  const textures = [
    material.alphaMap,
    material.aoMap,
    material.bumpMap,
    material.emissiveMap,
    material.map,
    material.metalnessMap,
    material.normalMap,
    material.roughnessMap,
  ];

  textures.forEach((texture) => {
    if (texture) {
      texture.anisotropy = anisotropy;
      texture.needsUpdate = true;
    }
  });
}

export function BuildingModel({
  activeHotspot,
  arrival,
  facadeSettings,
  glazingSettings,
  interiorIntensity,
  onReady,
  reducedMotion,
}: BuildingModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const intro = useRef(0);
  const readyReported = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);
  const maximumAnisotropy = gl.capabilities.getMaxAnisotropy();
  const extendLoader = useCallback(
    (loader: GLTFLoader) => {
      if (!ktx2SupportDetected) {
        ktx2Loader.detectSupport(gl);
        ktx2SupportDetected = true;
      }

      loader.setKTX2Loader(ktx2Loader);
    },
    [gl],
  );
  const { scene } = useGLTF(
    atriumModelPath,
    false,
    true,
    extendLoader,
  );
  const model = useMemo(() => scene.clone(true), [scene]);

  useLayoutEffect(() => {
    const ownedMaterials: THREE.Material[] = [];

    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) {
        return;
      }

      const sourceMaterials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      const materials = sourceMaterials.map((source) => {
        if (
          source instanceof THREE.MeshStandardMaterial &&
          source.name === "MAT_A01_GLASS_SMOKE"
        ) {
          return createGlassMaterial(source);
        }

        if (
          source instanceof THREE.MeshStandardMaterial &&
          source.name === "MAT_A01_LIMESTONE_LIGHT"
        ) {
          return createFacadeMaterial(source);
        }

        if (
          source instanceof THREE.MeshStandardMaterial &&
          source.name === "MAT_A01_WATER_DARK"
        ) {
          return createWaterMaterial(source);
        }

        const material = source.clone();

        if (material instanceof THREE.MeshStandardMaterial) {
          material.envMapIntensity = 0.82;
          if (material.name === "MAT_A01_VEGETATION_SILVER") {
            material.emissive.set("#0d160f");
            material.emissiveIntensity = 0.08;
          }
          if (material.name === "MAT_A01_LANDSCAPE_DARK") {
            material.color.set("#10171c");
            material.map = null;
            material.normalMap = null;
            material.roughness = 1;
          }
          if (
            material.name === "Rock05" ||
            material.name === "Rock08"
          ) {
            material.color.set("#1b2227");
            material.map = null;
            material.roughness = 1;
          }
          if (material.name === "MAT_A01_INTERIOR_WARM") {
            material.color.set("#9b5c32");
            material.emissive.set("#e69452");
            material.emissiveIntensity = interiorIntensity;
          }
          material.userData.baseEmissive = material.emissive.getHex();
          material.userData.baseEmissiveIntensity =
            material.emissiveIntensity;
        }

        return material;
      });

      materials.forEach((material) =>
        setMaximumTextureFiltering(material, maximumAnisotropy),
      );
      ownedMaterials.push(...materials);
      object.material = Array.isArray(object.material)
        ? materials
        : materials[0];
      object.castShadow = !materials.some(
        (material) =>
          material.name === "MAT_A01_GLASS_SMOKE" ||
          material.name === "MAT_A01_INTERIOR_WARM",
      );
      object.receiveShadow =
        !materials.some(
          (material) =>
            material.name === "MAT_A01_GLASS_SMOKE" ||
            material.name === "MAT_A01_INTERIOR_WARM",
        );
    });

    return () => {
      ownedMaterials.forEach((material) => material.dispose());
    };
  }, [interiorIntensity, maximumAnisotropy, model]);

  useFrame((state, delta) => {
    const group = groupRef.current;

    if (!group) {
      return;
    }

    intro.current = reducedMotion
      ? 1
      : Math.min(1, intro.current + delta * 0.7);
    const eased = 1 - Math.pow(1 - intro.current, 4);
    const baseY = -0.45;

    group.position.y = baseY - (1 - eased) * 0.7;
    group.rotation.y =
      -0.16 +
      (1 - eased) * 0.08 +
      (reducedMotion ? 0 : state.pointer.x * 0.006);

    if (intro.current < 1) {
      invalidate();
    }

    if (!readyReported.current) {
      readyReported.current = true;
      onReady();
    }
  });

  useEffect(() => {
    const activeMaterialRole = buildingHotspots.find(
      (hotspot) => hotspot.id === activeHotspot,
    )?.materialRole;

    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) {
        return;
      }

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      materials.forEach((material) => {
        if (!(material instanceof THREE.MeshStandardMaterial)) {
          return;
        }

        const active = material.name === activeMaterialRole;
        material.emissive.setHex(
          active
            ? 0xb87943
            : Number(material.userData.baseEmissive ?? 0),
        );
        material.emissiveIntensity = active
          ? 0.28
          : Number(material.userData.baseEmissiveIntensity ?? 0);
      });
    });
  }, [activeHotspot, model]);

  useEffect(() => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) {
        return;
      }

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      materials.forEach((material) => {
        if (!(material instanceof THREE.MeshStandardMaterial)) {
          return;
        }

        if (material.name === "MAT_A01_LIMESTONE_LIGHT") {
          material.color.set(
            arrival ? "#787d78" : facadeSettings.color,
          );
          material.metalness = arrival ? 0 : facadeSettings.metalness;
          material.roughness = arrival
            ? 0.82
            : facadeSettings.roughness;
        }

        if (material.name === "MAT_A01_GLASS_SMOKE") {
          material.color.set(
            arrival
              ? "#172a35"
              : glazingSettings.color,
          );
          material.opacity = glazingSettings.opacity;
          material.roughness = glazingSettings.roughness;
        }

        if (material.name === "MAT_A01_INTERIOR_WARM") {
          material.emissiveIntensity =
            arrival
              ? interiorIntensity * 0.52
              : interiorIntensity;
          material.userData.baseEmissiveIntensity =
            material.emissiveIntensity;
        }
      });
    });
  }, [
    arrival,
    facadeSettings,
    glazingSettings,
    interiorIntensity,
    model,
  ]);

  const position: [number, number, number] = [4, -0.45, -0.4];

  return (
    <group
      position={position}
      ref={groupRef}
      rotation={[0, -0.16, 0]}
      scale={1}
    >
      <primitive object={model} />
    </group>
  );
}
