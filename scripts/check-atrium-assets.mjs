import { resolve } from "node:path";

import { NodeIO } from "@gltf-transform/core";
import {
  ALL_EXTENSIONS,
} from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";

import {
  assetBudgets,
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

for (const quality of ["desktop", "mobile"]) {
  const path = resolve(modelPaths[quality]);
  const file = Bun.file(path);

  assert(await file.exists(), `${quality}: GLB is missing`);

  const document = await io.read(path);
  const root = document.getRoot();
  const meshes = root.listMeshes();
  const materials = root.listMaterials();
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

  console.log(
    `${quality}: ${(file.size / 1024).toFixed(1)} KiB, ` +
      `${triangles} triangles, ${drawCalls} draw calls, ` +
      `${materials.length} materials, ` +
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

}
