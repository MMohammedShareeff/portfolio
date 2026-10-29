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
 * How long an **optimized** image may be served without rechecking its source (T-155).
 *
 * Next 16 defaults this to four hours, and within that window `/_next/image` answers from
 * `.next/dev/cache/images` **without looking at the file on disk at all**. Replace a photo in
 * `/public` and the page keeps showing the old one — not from the browser, from the server, so a
 * hard reload does not help and neither does a private window. It is also per request, so the
 * widths you happen to have reloaded come back correct while the width your screen actually asks
 * for stays stale, which makes it look like a browser problem when it is not. That cost an hour.
 *
 * Four hours is right in production, where the source only changes on a deploy and the cache is
 * what keeps the optimizer cheap. It is wrong in development, where the source changes constantly
 * and the only sane behaviour is to re-read it. The price is re-optimizing on each request locally,
 * which is milliseconds for a handful of images.
 *
 * If a stale image survives anyway: delete `.next/dev/cache/images`. That folder is a cache and
 * regenerates; it is not the manifests, so removing it is safe with the dev server running.
 */
const minimumCacheTTL = process.env.NODE_ENV === "development" ? 0 : 14_400;

const nextConfig: NextConfig = {
  distDir,
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingRoot: projectRoot,
  images: { minimumCacheTTL },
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
