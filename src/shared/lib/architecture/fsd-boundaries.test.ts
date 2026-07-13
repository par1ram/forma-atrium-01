import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

const layerRanks = {
  app: 5,
  views: 4,
  widgets: 3,
  features: 2,
  entities: 1,
  shared: 0,
} as const;
type Layer = keyof typeof layerRanks;

function listSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      return listSourceFiles(path);
    }

    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

describe("FSD boundaries", () => {
  it("keeps dependencies directed toward lower layers", () => {
    const sourceRoot = join(process.cwd(), "src");
    const violations: string[] = [];

    for (const file of listSourceFiles(sourceRoot)) {
      const sourcePath = relative(sourceRoot, file);
      const [sourceLayer, sourceSlice] = sourcePath.split("/") as [
        Layer,
        string,
      ];
      const contents = readFileSync(file, "utf8");
      const imports = contents.matchAll(
        /from\s+["']@\/(app|views|widgets|features|entities|shared)\/([^/"']+)/g,
      );

      for (const match of imports) {
        const targetLayer = match[1] as Layer;
        const targetSlice = match[2];

        if (layerRanks[targetLayer] > layerRanks[sourceLayer]) {
          violations.push(
            `${sourcePath} imports upward from ${targetLayer}/${targetSlice}`,
          );
        }

        if (
          targetLayer === sourceLayer &&
          sourceLayer !== "shared" &&
          targetSlice !== sourceSlice
        ) {
          violations.push(
            `${sourcePath} crosses ${sourceLayer} slices into ${targetSlice}`,
          );
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
