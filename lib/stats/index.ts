import { platforms, type PlatformId } from "@/content/platforms";
import { fetchCodeforces } from "./codeforces";
import { fetchLeetCode } from "./leetcode";
import { fetchGitHub } from "./github";
import { fetchChessCom, fetchLichess } from "./chess";
import { hasUsableStats } from "./usable";
import type { PlatformStats, RawPlatformStats } from "./types";

export { hasUsableStats };

/**
 * The fallback chain every stats call goes through (T-070, CLAUDE.md section 11):
 *
 *   1. the platform, live;
 *   2. the last value this server saw, marked `ok: false`;
 *   3. the static value in `content/platforms.ts`, also `ok: false`.
 *
 * **A visitor never sees an error or a blank card.** That is the whole point: a portfolio that says
 * "LeetCode is down" is worse than one that says "updated 3 hours ago", and LeetCode's endpoint is
 * unofficial enough that this will happen.
 *
 * The memory cache is per server instance and is lost on a cold start, which is fine: step 3 is
 * always there, and step 1 refills it. It exists so that one platform failing for ten minutes does
 * not drag a card back to numbers from October.
 *
 * Each step stamps `source` (T-075), because this is the only place that knows which one answered,
 * and the card's wording depends on it: "Live", "last updated …" or "static sample data".
 */
const fetchers: Record<PlatformId, (handle: string) => Promise<RawPlatformStats>> = {
  codeforces: fetchCodeforces,
  leetcode: fetchLeetCode,
  lichess: fetchLichess,
  chesscom: fetchChessCom,
  github: fetchGitHub,
};

const lastGood = new Map<PlatformId, RawPlatformStats>();

export function isPlatformId(value: string): value is PlatformId {
  return Object.hasOwn(platforms, value);
}

export async function getStats(id: PlatformId): Promise<PlatformStats> {
  const config = platforms[id];

  try {
    const live = await fetchers[id](config.handle);
    if (!hasUsableStats(live)) {
      throw new Error(`${id} answered but carried no usable numbers for “${config.handle}”`);
    }
    lastGood.set(id, live);
    return { ...live, source: "live" };
  } catch (error) {
    // Logged, never surfaced. A broken upstream is the owner's problem to notice in the Vercel
    // logs, not the visitor's problem to read on the page.
    console.warn(`[stats] ${id} failed, falling back:`, (error as Error).message);

    const remembered = lastGood.get(id);
    if (remembered) return { ...remembered, ok: false, source: "cached" };

    return config.fallback;
  }
}
