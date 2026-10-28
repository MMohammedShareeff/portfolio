import type { RawPlatformStats } from "./types";

/**
 * Whether a response actually carries something to show (T-070).
 *
 * A platform can answer perfectly and still have nothing in it: `YourHandle` is a real Codeforces
 * account that has never entered a contest, so the call succeeds and every field comes back empty.
 * Treating that as live would put an empty card with a "Live" dot on the page, which is worse than
 * the static fallback, so it counts as a failure and the chain in `index.ts` carries on.
 *
 * It lives in its own file, with no imports but a type, so the tests can reach it: `index.ts` pulls
 * content in through the `@/` alias, which Node cannot resolve when it runs the tests directly.
 */
export function hasUsableStats(stats: RawPlatformStats): boolean {
  if (typeof stats.rating === "number") return true;
  if (typeof stats.solved?.total === "number" && stats.solved.total > 0) return true;
  if (stats.history && stats.history.length > 0) return true;
  if (stats.calendar && stats.calendar.length > 0) return true;
  if (stats.ratings && Object.values(stats.ratings).some((value) => typeof value === "number")) {
    return true;
  }
  return false;
}
