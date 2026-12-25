import { readFileSync } from "node:fs";
import path from "node:path";
import { climb, platforms, type PlatformId } from "@/content/platforms";
import type { PlatformStats } from "./types";
import { hasUsableStats } from "./usable";

/**
 * The numbers as they were when the site was built (D39). `pnpm stats` writes them just before every
 * build, on each publish and every six hours, so they arrive in the page itself: no loading state,
 * and nothing for a visitor's browser to fetch. A platform that never answered falls back to the
 * last value read by hand, in content/platforms.ts.
 */
export function readStats(id: PlatformId): PlatformStats {
  try {
    const file = path.join(process.cwd(), "public", "data", "stats", `${id}.json`);
    const stats = JSON.parse(readFileSync(file, "utf8")) as PlatformStats;
    if (hasUsableStats(stats)) return stats;
  } catch {
    // Not fetched, which is normal on a developer's machine.
  }
  return platforms[id].fallback;
}

/** Every Codeforces rating, first contest to latest: the line the whole identity is drawn from. */
export function ratingLine(): number[] {
  const ratings = (readStats("codeforces").history ?? []).map((entry) => entry.rating);
  return ratings.length >= climb.length ? ratings : climb;
}

export function dayOf(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
