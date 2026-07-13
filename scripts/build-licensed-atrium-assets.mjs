import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";

import { NodeIO } from "@gltf-transform/core";
import {
  ALL_EXTENSIONS,
  EXTMeshoptCompression,
} from "@gltf-transform/extensions";
import {
  dedup,
  flatten,
  getBounds,
  join,
  meshopt,
  prune,
  simplify,
  textureCompress,
  weld,
} from "@gltf-transform/functions";
import {
  MeshoptEncoder,
  MeshoptSimplifier,
} from "meshoptimizer";
import sharp from "sharp";

const sourcePath = resolve(
  "assets/source/atrium-01/modern-coastal-hillside-villa-master.glb",
);

const deliveries = {
  desktop: {
    output: resolve(
      "public/models/atrium-01/atrium-01-desktop.glb",
    ),
    ratio: 0.68,
    error: 0.0025,
    textureSize: 768,
    textureQuality: 64,
  },
  mobile: {
    output: resolve(
      "public/models/atrium-01/atrium-01-mobile.glb",
    ),
    ratio: 0.28,
    error: 0.012,
    textureSize: 512,
    textureQuality: 62,
  },
};

const materialRoles = new Map([
  ["Plaster", "MAT_A01_LIMESTONE_LIGHT"],
  ["Concrete048", "MAT_A01_LIMESTONE_LIGHT"],
  ["Glass", "MAT_A01_GLASS_SMOKE"],
  ["Glassend", "MAT_A01_GLASS_SMOKE"],
  ["Water", "MAT_A01_WATER_DARK"],
  ["Wood049", "MAT_A01_TIMBER_CHARRED"],
  ["synthetic_wood", "MAT_A01_TIMBER_CHARRED"],
  ["WindowFrame", "MAT_A01_METAL_GRAPHITE"],
  ["Chrome", "MAT_A01_METAL_GRAPHITE"],
  ["BlackMettal", "MAT_A01_METAL_GRAPHITE"],
  ["Black", "MAT_A01_METAL_GRAPHITE"],
  ["Light", "MAT_A01_INTERIOR_WARM"],
  ["Ground003", "MAT_A01_LANDSCAPE_DARK"],
  ["stone_pathway_02", "MAT_A01_LANDSCAPE_DARK"],
  ["rock_wall_11_disp_2k", "MAT_A01_LANDSCAPE_DARK"],
  ["LC_Dogwood_Tree_Material", "MAT_A01_VEGETATION_SILVER"],
  ["LC_Dogwood_Tree_Material1", "MAT_A01_VEGETATION_SILVER"],
  ["LC_Oak_Tree_Material", "MAT_A01_VEGETATION_SILVER"],
  ["LC_Oak_Tree_Material1", "MAT_A01_VEGETATION_SILVER"],
  ["ferns_1", "MAT_A01_VEGETATION_SILVER"],
  ["trop_leav_4", "MAT_A01_VEGETATION_SILVER"],
  ["trop_leav_5", "MAT_A01_VEGETATION_SILVER"],
]);

const mobileRemovalPatterns = [
  /^Faucet/,
  /^DiningTable/,
  /^OutdoorDiningTable/,
  /^Porsche/,
  /^Sphere\.001/,
  /^sunbed/,
  /^plants\.(?!$)/,
  /^ferns 1\.(?!$)/,
  /^trop_leav [45]\.(?!$)/,
  /^DogwoodTree\.00[2-4]/,
  /^rock\.00[4-9]/,
  /^rock\.01/,
];

const universalRemovalPatterns = [
  /^Bonsai/,
  /^DogwoodTree/,
  /^Oak\+Tree/,
  /^Porsche/,
];

function disposeTree(node) {
  for (const child of [...node.listChildren()]) {
    disposeTree(child);
  }

  node.dispose();
}

function removeMobileDetails(document) {
  for (const node of [...document.getRoot().listNodes()]) {
    if (
      mobileRemovalPatterns.some((pattern) =>
        pattern.test(node.getName()),
      )
    ) {
      disposeTree(node);
    }
  }
}

function removeUniversalDetails(document) {
  for (const node of [...document.getRoot().listNodes()]) {
    if (
      universalRemovalPatterns.some((pattern) =>
        pattern.test(node.getName()),
      )
    ) {
      disposeTree(node);
    }
  }
}

function assignMaterialRoles(document) {
  for (const material of document.getRoot().listMaterials()) {
    const role = materialRoles.get(material.getName());

    if (role) {
      material.setName(role);
    }
  }
}

function stripMobileDetailTextures(document) {
  for (const material of document.getRoot().listMaterials()) {
    material.setNormalTexture(null);
    material.setOcclusionTexture(null);
    material.setMetallicRoughnessTexture(null);
  }
}

function normalizeScene(document) {
  const scene = document.getRoot().listScenes()[0];
  const bounds = getBounds(scene);
  const size = bounds.max.map((value, index) => value - bounds.min[index]);
  const scale = 30 / Math.max(...size);
  const centerX = (bounds.min[0] + bounds.max[0]) / 2;
  const centerZ = (bounds.min[2] + bounds.max[2]) / 2;
  const wrapper = document
    .createNode("ATRIUM_01_MASTER")
    .setScale([scale, scale, scale])
    .setTranslation([
      -centerX * scale,
      -bounds.min[1] * scale,
      -centerZ * scale,
    ]);

  for (const child of [...scene.listChildren()]) {
    wrapper.addChild(child);
  }

  scene.addChild(wrapper);
  scene.setName("ATRIUM_01_SCENE");
}

async function buildDelivery(name, options) {
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      "meshopt.encoder": MeshoptEncoder,
    });
  const document = await io.read(sourcePath);

  removeUniversalDetails(document);

  if (name === "mobile") {
    removeMobileDetails(document);
    stripMobileDetailTextures(document);
  }

  assignMaterialRoles(document);
  normalizeScene(document);

  const geometryPreparation = [
    dedup(),
    prune(),
    flatten(),
    join({ keepNamed: false }),
    dedup(),
    prune(),
  ];

  await document.transform(
    ...geometryPreparation,
    weld(),
    simplify({
      simplifier: MeshoptSimplifier,
      ratio: options.ratio,
      error: options.error,
      lockBorder: true,
    }),
    textureCompress({
      encoder: sharp,
      targetFormat: "webp",
      resize: [options.textureSize, options.textureSize],
      quality: options.textureQuality,
      effort: 5,
    }),
    meshopt({
      encoder: MeshoptEncoder,
      level: "high",
    }),
    prune(),
  );

  document
    .createExtension(EXTMeshoptCompression)
    .setRequired(true);

  await mkdir(dirname(options.output), { recursive: true });
  await io.write(options.output, document);

  const output = Bun.file(options.output);
  console.log(
    `${name}: ${(output.size / 1024 / 1024).toFixed(1)} MiB`,
  );
}

await MeshoptEncoder.ready;
await MeshoptSimplifier.ready;

for (const [name, options] of Object.entries(deliveries)) {
  await buildDelivery(name, options);
}
