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

/**
 * Where the build writes (T-149).
 *
 * `next dev` and `next build` both own `.next` by default, so **building while the dev server is
 * running breaks the dev server**: the build rewrites `BUILD_ID`, the manifests and every chunk
 * filename, the already-open page then asks for chunks that no longer exist, and the dev client
 * reloads the page about once a second, forever. It looks like a bug in the site and is not.
 *
 * So a verification build can be pointed somewhere else with `NEXT_BUILD_DIR` (`pnpm build:verify`).
 * Unset, this is `.next`, which is what `pnpm dev`, `pnpm start` and Vercel all expect.
 */
const distDir = process.env.NEXT_BUILD_DIR || ".next";

/**
 * GitHub Pages serves plain files, so the site is exported as static HTML (D36). The base path is
 * "/portfolio" for a project repository and empty for a `<user>.github.io` one; the deploy workflow
 * asks GitHub which it is and sets the variable, so neither is written down here.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "export",
  distDir,
  basePath,
  trailingSlash: true,
  outputFileTracingRoot: projectRoot,
  experimental: { agentUpgrade: "security" },
  // No server means no image optimizer. The editor resizes photos before it uploads them instead.
  images: { unoptimized: true },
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
