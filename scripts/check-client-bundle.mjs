import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const projectRoot = process.cwd();
const htmlPath = path.join(
  projectRoot,
  ".next/server/app/index.html",
);
const html = await readFile(htmlPath, "utf8");
const assetMatches = html.match(
  /\/_next\/static\/chunks\/[^"?\\]+\.js/g,
) ?? [];
const assets = [...new Set(assetMatches)];
let initialBytes = 0;
let largestInitialBytes = 0;

for (const asset of assets) {
  const file = path.join(
    projectRoot,
    ".next",
    asset.replace("/_next/", ""),
  );
  const fileStat = await stat(file);
  initialBytes += fileStat.size;
  largestInitialBytes = Math.max(largestInitialBytes, fileStat.size);
}

const chunkDirectory = path.join(projectRoot, ".next/static/chunks");
const chunks = await readdir(chunkDirectory);
const deferredLargeChunks = [];

for (const chunk of chunks) {
  if (!chunk.endsWith(".js")) {
    continue;
  }

  const chunkStat = await stat(path.join(chunkDirectory, chunk));
  if (chunkStat.size > 800_000 && !html.includes(chunk)) {
    deferredLargeChunks.push(chunk);
  }
}

const budgets = {
  initialBytes: 750_000,
  largestInitialBytes: 350_000,
};

if (
  initialBytes > budgets.initialBytes ||
  largestInitialBytes > budgets.largestInitialBytes
) {
  throw new Error(
    `Client bundle budget exceeded: ${initialBytes} initial bytes, ${largestInitialBytes} largest initial chunk.`,
  );
}

if (deferredLargeChunks.length === 0) {
  throw new Error(
    "Expected the large Three.js/R3F chunk to remain deferred.",
  );
}

console.log(
  JSON.stringify(
    {
      deferredLargeChunks,
      initialBytes,
      initialChunks: assets.length,
      largestInitialBytes,
    },
    null,
    2,
  ),
);
