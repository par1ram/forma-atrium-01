import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";

import { Accessor, Document, NodeIO } from "@gltf-transform/core";
import {
  EXTMeshoptCompression,
  KHRMeshQuantization,
} from "@gltf-transform/extensions";
import { dedup, meshopt, prune, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  Euler,
  IcosahedronGeometry,
  Matrix4,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import {
  materialDefinitions,
  meshNames,
  modelPaths,
} from "./atrium-asset-contract.mjs";

function linearColor(hex) {
  const color = new Color(hex).convertSRGBToLinear();
  return [color.r, color.g, color.b];
}

function createGeometryCollector() {
  const geometries = new Map(
    Object.keys(materialDefinitions).map((key) => [key, []]),
  );

  function addGeometry(material, geometry, position, rotation, scale) {
    const matrix = new Matrix4();
    const rotationMatrix = new Matrix4().makeRotationFromEuler(
      new Euler(...rotation),
    );
    const scaleMatrix = new Matrix4().makeScale(...scale);
    const translationMatrix = new Matrix4().makeTranslation(...position);

    matrix.multiplyMatrices(translationMatrix, rotationMatrix).multiply(
      scaleMatrix,
    );

    const transformed = geometry.clone().applyMatrix4(matrix);
    const normalized = transformed.index
      ? transformed.toNonIndexed()
      : transformed;

    if (normalized !== transformed) {
      transformed.dispose();
    }
    geometries.get(material).push(normalized);
    geometry.dispose();
  }

  return {
    addBox(material, position, size, rotation = [0, 0, 0]) {
      addGeometry(
        material,
        new BoxGeometry(1, 1, 1),
        position,
        rotation,
        size,
      );
    },
    addCylinder(
      material,
      position,
      radius,
      height,
      segments,
      rotation = [0, 0, 0],
    ) {
      addGeometry(
        material,
        new CylinderGeometry(radius, radius, height, segments),
        position,
        rotation,
        [1, 1, 1],
      );
    },
    addRock(material, position, scale, rotation) {
      addGeometry(
        material,
        new DodecahedronGeometry(1, 0),
        position,
        rotation,
        scale,
      );
    },
    addCanopy(material, position, scale, detail) {
      addGeometry(
        material,
        new IcosahedronGeometry(1, detail),
        position,
        [0, 0, 0],
        scale,
      );
    },
    entries() {
      return geometries.entries();
    },
  };
}

function buildArchitecture(quality) {
  const desktop = quality === "desktop";
  const collector = createGeometryCollector();

  // Layered site instead of one flat slab.
  collector.addBox("landscape", [0, -0.72, 0], [44, 1.15, 31]);
  collector.addBox("landscape", [0.2, -0.03, 3.1], [20.5, 0.24, 11.8]);
  collector.addBox("landscape", [-7.2, -0.14, -3.8], [13, 0.2, 8.5]);
  collector.addBox("landscape", [10.1, -0.2, -3], [8.4, 0.16, 10]);

  // Ground-floor plinth, deep roof plates and structural cores.
  collector.addBox("charcoal", [-1.3, 0.16, 0.1], [17.8, 0.32, 8.8]);
  collector.addBox("charcoal", [-2.8, 2.92, 0.45], [10.6, 0.28, 6.6]);
  collector.addBox("charcoal", [5.35, 2.78, -1.2], [5.8, 0.28, 5.2]);
  collector.addBox("charcoal", [-7.45, 1.5, -0.15], [0.52, 2.7, 6.7]);
  collector.addBox("charcoal", [8.15, 1.45, -1.15], [0.56, 2.6, 5.4]);
  collector.addBox("charcoal", [1.2, 1.48, -3.85], [14.3, 2.55, 0.5]);
  for (const x of [-5.8, -2.15, 3.55, 7.25]) {
    collector.addBox("charcoal", [x, 1.48, 0], [0.38, 2.75, 0.5]);
  }

  // Warm interior volumes behind the glazing create real depth.
  collector.addBox("emissive", [-4.05, 1.48, 0.15], [3.05, 2.18, 4.9]);
  collector.addBox("emissive", [5.35, 1.45, -1.1], [4.35, 2.05, 3.7]);
  collector.addBox("emissive", [-2.65, 4.45, -0.35], [7.6, 1.72, 4.5]);
  collector.addBox("emissive", [5.15, 4.3, -1.75], [4.65, 1.62, 3.4]);

  // Ground-level glass envelope.
  collector.addBox("glass", [-4.05, 1.48, 3.08], [6.65, 2.2, 0.1]);
  collector.addBox("glass", [4.95, 1.45, 1.56], [5.25, 2.08, 0.1]);
  collector.addBox("glass", [-0.52, 1.48, 1.55], [0.1, 2.18, 3.15]);
  collector.addBox("glass", [1.72, 1.48, 1.55], [0.1, 2.18, 3.15]);
  collector.addBox("glass", [8.05, 1.45, -1.1], [0.1, 2.08, 3.8]);

  // The limestone upper floor is assembled as deep frames, not solid boxes.
  collector.addBox("limestone", [-2.75, 3.23, 0], [11.7, 0.48, 6.35]);
  collector.addBox("limestone", [-2.75, 5.72, 0], [11.7, 0.5, 6.35]);
  collector.addBox("limestone", [-8.35, 4.47, 0], [0.5, 2.52, 6.35]);
  collector.addBox("limestone", [2.85, 4.47, -1.55], [0.5, 2.52, 3.25]);
  collector.addBox("limestone", [-2.75, 4.48, -3.05], [11.7, 2.5, 0.46]);
  collector.addBox("limestone", [-6.65, 4.48, 3.02], [3.05, 2.5, 0.42]);
  collector.addBox("limestone", [0.3, 4.48, 3.02], [4.65, 0.5, 0.42]);
  collector.addBox("limestone", [0.3, 5.48, 3.02], [4.65, 0.5, 0.42]);

  collector.addBox("limestone", [5.65, 3.12, -1.35], [6.1, 0.42, 4.8]);
  collector.addBox("limestone", [5.65, 5.48, -1.35], [6.1, 0.46, 4.8]);
  collector.addBox("limestone", [8.48, 4.3, -1.35], [0.46, 2.38, 4.8]);
  collector.addBox("limestone", [2.82, 4.3, -2.95], [0.46, 2.38, 1.6]);
  collector.addBox("limestone", [5.65, 4.3, -3.53], [6.1, 2.38, 0.42]);
  collector.addBox("limestone", [5.65, 5.83, -1.35], [6.55, 0.2, 5.15]);

  // Recessed façade joints and roof shadow gaps give the monolith scale.
  for (const y of [3.7, 4.25, 4.8, 5.35]) {
    collector.addBox("metal", [-6.64, y, 3.245], [3.0, 0.022, 0.025]);
    collector.addBox("metal", [7.8, y, 1.305], [1.3, 0.022, 0.025]);
  }
  collector.addBox("metal", [-2.75, 5.46, 3.245], [11.5, 0.035, 0.028]);
  collector.addBox("metal", [5.65, 5.25, 1.305], [5.9, 0.035, 0.028]);
  collector.addBox("metal", [-2.75, 3.49, 3.245], [11.5, 0.035, 0.028]);
  collector.addBox("metal", [5.65, 3.35, 1.305], [5.9, 0.035, 0.028]);

  // Upper glazing and recessed shadow lines.
  collector.addBox("glass", [-2.35, 4.48, 3.11], [4.85, 1.52, 0.1]);
  collector.addBox("glass", [5.52, 4.3, 1.08], [4.9, 1.45, 0.1]);
  collector.addBox("glass", [8.58, 4.3, -1.35], [0.1, 1.45, 3.28]);
  collector.addBox("timber", [-2.35, 3.52, 2.92], [5.12, 0.14, 0.26]);
  collector.addBox("timber", [5.52, 3.38, 0.9], [5.15, 0.14, 0.26]);

  const frontMullions = desktop ? 13 : 7;
  for (let index = 0; index <= frontMullions; index += 1) {
    const progress = index / frontMullions;
    collector.addBox(
      "metal",
      [-4.72 + progress * 4.75, 4.48, 3.2],
      [0.055, 1.58, 0.12],
    );
  }
  const rightMullions = desktop ? 11 : 6;
  for (let index = 0; index <= rightMullions; index += 1) {
    const progress = index / rightMullions;
    collector.addBox(
      "metal",
      [3.05 + progress * 4.88, 4.3, 1.16],
      [0.055, 1.5, 0.12],
    );
  }

  // Entrance portal and a dense vertical timber veil.
  collector.addBox("timber", [0.58, 1.52, 3.06], [2.05, 2.45, 0.18]);
  collector.addBox("glass", [0.58, 1.52, 3.16], [1.7, 2.15, 0.08]);
  const finCount = desktop ? 27 : 13;
  for (let index = 0; index < finCount; index += 1) {
    const progress = index / Math.max(1, finCount - 1);
    collector.addBox(
      "metal",
      [2.9 + progress * 5.25, 1.48, 1.82],
      [0.075, 2.5, 0.58],
    );
  }

  const downlightCount = desktop ? 11 : 6;
  for (let index = 0; index < downlightCount; index += 1) {
    const progress = index / Math.max(1, downlightCount - 1);
    collector.addCylinder(
      "emissive",
      [-6.2 + progress * 12.4, 2.735, 2.35],
      0.055,
      0.035,
      10,
    );
  }

  // Courtyard, reflecting pool, terraces and approach steps.
  collector.addBox("landscape", [0.6, 0.3, 0.55], [3.6, 0.26, 3.6]);
  collector.addBox("water", [5.15, 0.36, 4.18], [7.2, 0.08, 2.35]);
  collector.addBox("metal", [5.15, 0.34, 4.18], [7.42, 0.06, 2.57]);
  collector.addBox("water", [5.15, 0.39, 4.18], [7.1, 0.04, 2.25]);

  const stairCount = desktop ? 7 : 4;
  for (let index = 0; index < stairCount; index += 1) {
    collector.addBox(
      "landscape",
      [-1.15, 0.03 + index * 0.075, 6.9 - index * 0.34],
      [10.4 - index * 0.28, 0.15, 0.72],
    );
  }
  collector.addBox("landscape", [-6.5, 0.2, 5.15], [4.6, 0.2, 3.25]);
  collector.addBox("landscape", [10.15, 0.12, 3.6], [3.2, 0.16, 5.9]);

  // Atrium tree and silver grasses.
  collector.addCylinder("timber", [0.6, 2.35, 0.55], 0.13, 4.1, 12);
  for (const [height, yaw, offset] of [
    [2.5, 0.2, 0.1],
    [2.25, -0.45, -0.08],
    [2.1, 0.72, 0.06],
  ]) {
    collector.addCylinder(
      "timber",
      [0.6 + offset, 4.15, 0.55],
      0.055,
      height,
      8,
      [0, 0, yaw],
    );
  }
  collector.addCanopy(
    "vegetation",
    [0.55, 5.95, 0.55],
    [1.35, 1.15, 1.3],
    desktop ? 2 : 1,
  );
  collector.addCanopy(
    "vegetation",
    [0.05, 5.55, 0.4],
    [0.9, 0.72, 1],
    desktop ? 1 : 0,
  );

  const grassClusters = desktop ? 34 : 14;
  for (let index = 0; index < grassClusters; index += 1) {
    const side = index % 2 === 0 ? -1 : 1;
    const row = Math.floor(index / 2);
    const x = side < 0 ? -10.5 + (row % 6) * 1.05 : 9.8 + (row % 4) * 0.82;
    const z = 6.3 - Math.floor(row / 5) * 1.55 + (index % 3) * 0.18;
    const height = 0.6 + (index % 4) * 0.12;
    collector.addBox(
      "vegetation",
      [x, height * 0.5 - 0.02, z],
      [0.055, height, 0.055],
      [0, (index % 5) * 0.24, side * 0.12],
    );
  }

  const rocks = [
    [-13.4, -0.12, 6.6, 1.9, 0.7],
    [-10.8, -0.2, -7.6, 1.45, 1.2],
    [-7.4, -0.12, 9.2, 1.55, 0.35],
    [-3.8, -0.22, -10.5, 2.1, 0.9],
    [4.8, -0.15, 10.4, 1.65, 1.1],
    [10.8, -0.18, 8.2, 2.05, 0.45],
    [14.8, -0.15, 3.4, 1.75, 0.75],
    [14, -0.2, -7.8, 2.2, 0.2],
    [7.8, -0.15, -10.8, 1.85, 1.3],
    [-9.2, -0.12, 1.6, 1.3, 0.5],
    [12.2, -0.18, 0.3, 1.2, 0.95],
    [-12, -0.16, -1.8, 1.4, 0.25],
  ];

  rocks.slice(0, desktop ? rocks.length : 5).forEach(([x, y, z, size, yaw]) => {
    collector.addRock(
      "landscape",
      [x, y, z],
      [size, size * 0.6, size * 0.9],
      [yaw * 0.2, yaw, yaw * 0.12],
    );
  });

  return collector;
}

function createMaterial(document, definition) {
  const [r, g, b] = linearColor(definition.color);
  const material = document
    .createMaterial(definition.name)
    .setBaseColorFactor([r, g, b, definition.alpha ?? 1])
    .setRoughnessFactor(definition.roughness)
    .setMetallicFactor(definition.metalness);

  if (definition.emissive) {
    material.setEmissiveFactor(linearColor(definition.emissive));
  }

  if (definition.alpha) {
    material.setAlphaMode("BLEND").setDoubleSided(true);
  }

  return material;
}

function addMergedMesh(document, scene, buffer, materialKey, geometries) {
  if (geometries.length === 0) {
    return;
  }

  const geometry = mergeGeometries(geometries, false);
  const material = createMaterial(
    document,
    materialDefinitions[materialKey],
  );
  const primitive = document.createPrimitive().setMaterial(material);

  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const uv = geometry.getAttribute("uv");
  const indices = geometry.getIndex();

  primitive.setAttribute(
    "POSITION",
    document
      .createAccessor(`${meshNames[materialKey]}_POSITION`, buffer)
      .setType(Accessor.Type.VEC3)
      .setArray(new Float32Array(position.array)),
  );
  primitive.setAttribute(
    "NORMAL",
    document
      .createAccessor(`${meshNames[materialKey]}_NORMAL`, buffer)
      .setType(Accessor.Type.VEC3)
      .setArray(new Float32Array(normal.array)),
  );

  if (uv) {
    primitive.setAttribute(
      "TEXCOORD_0",
      document
        .createAccessor(`${meshNames[materialKey]}_UV`, buffer)
        .setType(Accessor.Type.VEC2)
        .setArray(new Float32Array(uv.array)),
    );
  }

  if (indices) {
    const IndexArray =
      indices.count > 65_535 ? Uint32Array : Uint16Array;
    primitive.setIndices(
      document
        .createAccessor(`${meshNames[materialKey]}_INDICES`, buffer)
        .setType(Accessor.Type.SCALAR)
        .setArray(new IndexArray(indices.array)),
    );
  }

  const mesh = document
    .createMesh(meshNames[materialKey])
    .addPrimitive(primitive);
  const node = document
    .createNode(meshNames[materialKey])
    .setMesh(mesh)
    .setExtras({
      asset: "ATRIUM_01",
      materialRole: materialKey,
    });

  scene.addChild(node);
  geometry.dispose();
  geometries.forEach((item) => item.dispose());
}

async function buildAsset(quality) {
  const document = new Document();
  const scene = document.createScene("SCENE_A01").setExtras({
    asset: "ATRIUM_01",
    quality,
    source: "scripts/build-atrium-assets.mjs",
  });
  const buffer = document.createBuffer("BUFFER_A01");
  const collector = buildArchitecture(quality);

  for (const [materialKey, geometries] of collector.entries()) {
    addMergedMesh(
      document,
      scene,
      buffer,
      materialKey,
      geometries,
    );
  }

  await MeshoptEncoder.ready;
  await document.transform(
    weld({ tolerance: 0.0001 }),
    dedup(),
    prune(),
    meshopt({
      encoder: MeshoptEncoder,
      level: "high",
      quantizePosition: quality === "desktop" ? 14 : 12,
      quantizeNormal: 10,
      quantizeTexcoord: 10,
    }),
  );

  const outputPath = resolve(modelPaths[quality]);
  const filename = outputPath.split("/").at(-1);
  const io = new NodeIO()
    .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
    .registerDependencies({
      "meshopt.decoder": MeshoptDecoder,
      "meshopt.encoder": MeshoptEncoder,
    });

  await mkdir(dirname(outputPath), { recursive: true });
  await io.write(outputPath, document);
  await MeshoptDecoder.ready;
  await io.read(outputPath);

  const bytes = Bun.file(outputPath).size;
  const meshes = document.getRoot().listMeshes();
  const triangles = meshes.reduce(
    (total, mesh) =>
      total +
      mesh.listPrimitives().reduce((primitiveTotal, primitive) => {
        const indices = primitive.getIndices();
        const positions = primitive.getAttribute("POSITION");
        return (
          primitiveTotal +
          Math.floor((indices?.getCount() ?? positions?.getCount() ?? 0) / 3)
        );
      }, 0),
    0,
  );

  return {
    filename,
    bytes,
    drawCalls: meshes.reduce(
      (total, mesh) => total + mesh.listPrimitives().length,
      0,
    ),
    materials: document.getRoot().listMaterials().length,
    triangles,
  };
}

const results = await Promise.all([
  buildAsset("desktop"),
  buildAsset("mobile"),
]);

for (const result of results) {
  console.log(
    `${result.filename}: ${(result.bytes / 1024).toFixed(1)} KiB, ` +
      `${result.triangles} triangles, ${result.drawCalls} draw calls, ` +
      `${result.materials} materials`,
  );
}
