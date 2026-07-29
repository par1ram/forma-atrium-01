import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { availableParallelism, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { promisify } from "node:util";

import { NodeIO } from "@gltf-transform/core";
import {
  ALL_EXTENSIONS,
  EXTMeshoptCompression,
  KHRTextureBasisu,
} from "@gltf-transform/extensions";
import {
  dedup,
  flatten,
  getBounds,
  join as joinMeshes,
  meshopt,
  prune,
  weld,
} from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";

import {
  assetRequirements,
  modelPaths,
} from "./atrium-asset-contract.mjs";

const execFileAsync = promisify(execFile);

const sourcePath = resolve(
  "assets/source/atrium-01/modern-coastal-hillside-villa-master.glb",
);

const delivery = {
  contentHash: assetRequirements.contentHash,
  output: resolve(modelPaths.ultra),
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

const treeRootPatterns = [
  /^Bonsai$/,
  /^DogwoodTree\.\d{3}$/,
  /^Oak\+Tree_260112$/,
];

const hiddenInteriorPatterns = [
  /^Cylinder_Couch_0$/,
  /^DiningTable\.001_/,
  /^Faucet1_/,
  /^Faucet2_/,
];

function disposeNodeTree(node) {
  for (const child of [...node.listChildren()]) {
    disposeNodeTree(child);
  }

  node.dispose();
}

function removeTrees(document) {
  const treeRoots = document
    .getRoot()
    .listNodes()
    .filter((node) =>
      treeRootPatterns.some((pattern) =>
        pattern.test(node.getName()),
      ),
    );

  for (const tree of treeRoots) {
    disposeNodeTree(tree);
  }

  console.log(`tree groups removed: ${treeRoots.length}`);
}

function removeHiddenInteriorDetails(document) {
  const hiddenNodes = document
    .getRoot()
    .listNodes()
    .filter((node) =>
      hiddenInteriorPatterns.some((pattern) => pattern.test(node.getName())),
    );

  for (const node of hiddenNodes) {
    disposeNodeTree(node);
  }

  console.log(`hidden interior nodes removed: ${hiddenNodes.length}`);
}

function assignMaterialRoles(document) {
  for (const material of document.getRoot().listMaterials()) {
    const role = materialRoles.get(material.getName());

    if (role) {
      material.setName(role);
    }
  }
}

function stripRuntimeUnusedTextures(document) {
  for (const material of document.getRoot().listMaterials()) {
    if (material.getName() === "MAT_A01_LANDSCAPE_DARK") {
      material.setBaseColorTexture(null);
      material.setNormalTexture(null);
    }

    if (material.getName() === "Rock05" || material.getName() === "Rock08") {
      material.setBaseColorTexture(null);
    }

    if (material.getName() === "MAT_A01_WATER_DARK") {
      material.setMetallicRoughnessTexture(null);
    }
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

function getTextureSlots(root, texture) {
  return texture
    .getGraph()
    .listParentEdges(texture)
    .filter((edge) => edge.getParent() !== root)
    .map((edge) => edge.getName());
}

function getSourceExtension(mimeType) {
  if (mimeType === "image/png") {
    return "png";
  }

  if (mimeType === "image/webp") {
    return "webp";
  }

  return "jpg";
}

async function mapConcurrent(items, concurrency, worker) {
  let nextIndex = 0;

  await Promise.all(
    Array.from(
      { length: Math.min(concurrency, items.length) },
      async () => {
        while (nextIndex < items.length) {
          const index = nextIndex;
          nextIndex += 1;
          await worker(items[index], index);
        }
      },
    ),
  );
}

async function encodeTexture({ input, isColor, isNormalMap, output }) {
  const textureProfile = isNormalMap
    ? [
        "-etc1s",
        "-quality",
        "100",
        "-effort",
        "3",
        "-normal_map",
      ]
    : [
        "-etc1s",
        "-quality",
        "100",
        "-effort",
        "3",
        isColor ? "-srgb" : "-linear",
      ];

  await execFileAsync(
    "basisu",
    [
      input,
      "-ktx2",
      ...textureProfile,
      "-mipmap",
      "-quiet",
      "-output_file",
      output,
    ],
    { maxBuffer: 1024 * 1024 },
  );
}

async function compressTextures(document) {
  const root = document.getRoot();
  const textures = root.listTextures();
  const temporaryDirectory = await mkdtemp(
    join(tmpdir(), "atrium-01-textures-"),
  );

  try {
    await execFileAsync("basisu", ["-version"]);

    const work = [];

    for (const [index, texture] of textures.entries()) {
      const image = texture.getImage();

      if (!image) {
        continue;
      }

      const slots = getTextureSlots(root, texture);
      const name = `texture-${String(index).padStart(3, "0")}`;
      const input = join(
        temporaryDirectory,
        `${name}.${getSourceExtension(texture.getMimeType())}`,
      );
      const output = join(temporaryDirectory, `${name}.ktx2`);

      await writeFile(input, image);
      work.push({
        input,
        isColor: slots.includes("baseColorTexture"),
        isNormalMap: slots.includes("normalTexture"),
        output,
        texture,
      });
    }

    let completed = 0;
    const concurrency = Math.min(
      8,
      Math.max(4, availableParallelism()),
    );

    await mapConcurrent(work, concurrency, async (item) => {
      await encodeTexture(item);
      item.texture.setImage(await readFile(item.output));
      item.texture.setMimeType("image/ktx2");
      completed += 1;

      if (completed % 10 === 0 || completed === work.length) {
        console.log(`textures: ${completed}/${work.length}`);
      }
    });

    document.createExtension(KHRTextureBasisu).setRequired(true);
  } finally {
    await rm(temporaryDirectory, { force: true, recursive: true });
  }
}

async function buildDelivery(options) {
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      "meshopt.encoder": MeshoptEncoder,
  });
  const document = await io.read(sourcePath);

  removeTrees(document);
  assignMaterialRoles(document);
  stripRuntimeUnusedTextures(document);
  normalizeScene(document);
  removeHiddenInteriorDetails(document);

  const geometryPreparation = [
    dedup(),
    prune(),
    flatten(),
    joinMeshes({ keepNamed: false }),
    dedup(),
    prune(),
  ];

  await document.transform(
    ...geometryPreparation,
    weld(),
  );
  await compressTextures(document);
  await document.transform(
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
  const contentHash = createHash("sha256")
    .update(await readFile(options.output))
    .digest("hex")
    .slice(0, 8);

  if (contentHash !== options.contentHash) {
    throw new Error(
      `Update the immutable asset hash: expected ${options.contentHash}, built ${contentHash}`,
    );
  }

  console.log(
    `ultra: ${(output.size / 1024 / 1024).toFixed(1)} MiB`,
  );
}

await MeshoptEncoder.ready;
await buildDelivery(delivery);
