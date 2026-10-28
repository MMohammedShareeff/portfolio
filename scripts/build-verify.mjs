/**
 * A production build that cannot disturb a running dev server (T-149).
 *
 * `next dev` and `next build` both own `.next`. Building into it while the dev server is running
 * replaces the build id and every chunk filename, so the page already open in the browser starts
 * asking for files that no longer exist and the dev client reloads it about once a second, for
 * ever. That is what "the page keeps refreshing" was.
 *
 * This runs the same build, with the same checks, into `.next-verify`, which nothing else reads.
 * Use it for "does it still build?" while developing. `pnpm build` stays exactly as it was, because
 * that is what Vercel runs.
 *
 *   pnpm build:verify
 */
import { spawnSync } from "node:child_process";

const steps = [
  ["node", ["scripts/copy-pdfjs-assets.mjs"]],
  ["node", ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/check-content.mjs"]],
  ["npx", ["next", "build"]],
];

for (const [command, args] of steps) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: { ...process.env, NEXT_BUILD_DIR: ".next-verify" },
  });

  if (result.status !== 0) process.exit(result.status ?? 1);
}
