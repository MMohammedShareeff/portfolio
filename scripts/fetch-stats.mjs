/**
 * Asks each platform for the owner's numbers and writes them to public/data/stats/{id}.json.
 *
 * GitHub Pages has no server to ask on a visitor's behalf, so the deploy workflow runs this before
 * every build and on a schedule. One platform failing never fails the build. For each platform:
 *
 *   1. the platform itself, marked `source: "live"`;
 *   2. the file the live site is serving now, marked `source: "cached"`, so one bad night does not
 *      throw away yesterday's true number;
 *   3. nothing, and the page shows the last known value from content/platforms.ts.
 *
 *   pnpm stats
 */
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const load = (file) => import(`file:///${root}/${file}`);

const { platforms } = await load("content/platforms.ts");
const { fetchCodeforces } = await load("lib/stats/codeforces.ts");
const { fetchLeetCode } = await load("lib/stats/leetcode.ts");
const { fetchGitHub } = await load("lib/stats/github.ts");
const { fetchChessCom, fetchLichess } = await load("lib/stats/chess.ts");
const { hasUsableStats } = await load("lib/stats/usable.ts");

const fetchers = {
  codeforces: fetchCodeforces,
  leetcode: fetchLeetCode,
  github: fetchGitHub,
  chesscom: fetchChessCom,
  lichess: fetchLichess,
};

const out = path.join(root, "public", "data", "stats");
const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");

const withTimeout = (promise, ms) => {
  let timer;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer in ${ms / 1000}s`)), ms);
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
};

async function previous(id) {
  if (!site || site.includes("localhost")) return null;
  const response = await fetch(`${site}/data/stats/${id}.json`, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return null;
  const stats = await response.json();
  return hasUsableStats(stats) ? { ...stats, ok: false, source: "cached" } : null;
}

async function statsFor(id, handle) {
  try {
    const live = await withTimeout(fetchers[id](handle), 30_000);
    if (!hasUsableStats(live)) throw new Error("answered with no usable numbers");
    return { ...live, source: "live" };
  } catch (error) {
    console.warn(`! ${id}: ${error.message}`);
    return previous(id).catch(() => null);
  }
}

await mkdir(out, { recursive: true });

await Promise.all(
  Object.values(platforms).map(async ({ id, handle }) => {
    if (!handle) return;
    const file = path.join(out, `${id}.json`);
    const stats = await statsFor(id, handle);
    if (!stats) {
      await rm(file, { force: true });
      console.warn(`! ${id}: the page will show its last known value`);
      return;
    }
    await writeFile(file, `${JSON.stringify(stats)}\n`, "utf8");
    console.log(`✓ ${id} (${stats.source})`);
  }),
);

// A request that timed out can hold the process open long after everything useful is done.
process.exit(0);
