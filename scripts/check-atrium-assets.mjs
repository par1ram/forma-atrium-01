import { createHash } from "node:crypto";
import { resolve } from "node:path";

import { NodeIO } from "@gltf-transform/core";
import {
  ALL_EXTENSIONS,
} from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";

import {
  assetBudgets,
  assetRequirements,
  modelPaths,
  requiredMaterialRoles,
} from "./atrium-asset-contract.mjs";

await MeshoptDecoder.ready;

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder });

const expectedMaterials = new Set(requiredMaterialRoles);

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

for (const quality of ["ultra"]) {
  const path = resolve(modelPaths[quality]);
  const file = Bun.file(path);

  assert(await file.exists(), `${quality}: GLB is missing`);
  const contentHash = createHash("sha256")
    .update(Buffer.from(await file.arrayBuffer()))
    .digest("hex")
    .slice(0, 8);
  assert(
    contentHash === assetRequirements.contentHash,
    `${quality}: immutable content hash ${contentHash} does not match ${assetRequirements.contentHash}`,
  );

  const document = await io.read(path);
  const root = document.getRoot();
  const meshes = root.listMeshes();
  const materials = root.listMaterials();
  const textures = root.listTextures();
  const materialSet = new Set(
    materials.map((material) => material.getName()),
  );
  const drawCalls = meshes.reduce(
    (total, mesh) => total + mesh.listPrimitives().length,
    0,
  );
  const gpuBytes = root
    .listAccessors()
    .reduce((total, accessor) => total + accessor.getByteLength(), 0);
  const triangles = meshes.reduce(
    (total, mesh) =>
      total +
      mesh.listPrimitives().reduce((primitiveTotal, primitive) => {
        const indices = primitive.getIndices();
        const positions = primitive.getAttribute("POSITION");
        return (
          primitiveTotal +
          Math.floor(
            (indices?.getCount() ?? positions?.getCount() ?? 0) / 3,
          )
        );
      }, 0),
    0,
  );

  for (const name of expectedMaterials) {
    assert(materialSet.has(name), `${quality}: missing material ${name}`);
  }

  assert(
    textures.every(
      (texture) =>
        texture.getMimeType() === assetRequirements.textureMimeType,
    ),
    `${quality}: every texture must use ${assetRequirements.textureMimeType}`,
  );
  const maxNativeTextureDimension = Math.max(
    ...textures.flatMap((texture) => texture.getSize() ?? [0, 0]),
  );
  assert(
    maxNativeTextureDimension ===
      assetRequirements.maxNativeTextureDimension,
    `${quality}: expected native ${assetRequirements.maxNativeTextureDimension}px texture, got ${maxNativeTextureDimension}px`,
  );

  console.log(
    `${quality}: ${(file.size / 1024).toFixed(1)} KiB, ` +
      `${triangles} triangles, ${drawCalls} draw calls, ` +
      `${materials.length} materials, ` +
      `${textures.length} KTX2 textures up to ${maxNativeTextureDimension}px, ` +
      `${(gpuBytes / 1024).toFixed(1)} KiB geometry memory`,
  );

  assert(
    file.size <= assetBudgets[quality].bytes,
    `${quality}: ${file.size} bytes exceeds asset budget`,
  );
  assert(
    drawCalls <= assetBudgets[quality].drawCalls,
    `${quality}: ${drawCalls} draw calls exceeds budget`,
  );
  assert(
    gpuBytes <= assetBudgets[quality].gpuBytes,
    `${quality}: ${gpuBytes} GPU bytes exceeds budget`,
  );
  assert(
    triangles <= assetBudgets[quality].triangles,
    `${quality}: ${triangles} triangles exceeds budget`,
  );
  assert(
    textures.length <= assetBudgets[quality].textures,
    `${quality}: ${textures.length} textures exceeds budget`,
  );

}
