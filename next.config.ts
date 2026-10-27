import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

// The whole D: drive is a single git repository (D:\.git), so Next would otherwise walk up and
// infer the drive root as the workspace root. Pinning it keeps module resolution and the
// production file trace inside the project.
// Note: this does NOT silence the "Watchpack Error (initial scan) ... System Volume Information"
// message. That comes from Next's dev file watcher scanning the drive root, which is internal to
// watchpack and not configurable. It is logged once and is harmless.
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingRoot: projectRoot,
  turbopack: {
    root: projectRoot,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
