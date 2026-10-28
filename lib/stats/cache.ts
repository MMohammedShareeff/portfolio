/**
 * How long a platform's answer is kept before anyone asks it again (CLAUDE.md section 11).
 *
 * **One fetch a day, not one an hour.** The owner's call: a contest rating or a solved count changes
 * a few times a month, so refreshing hourly bought nothing and spent 24 requests a day per platform
 * on each of five platforms. At a day it is five requests a day in total, however many visitors
 * there are, and the numbers are still never more than a day behind. LeetCode's endpoint is
 * unofficial, so being a quiet neighbour there matters more than freshness.
 *
 * `STALE` is how long the edge may keep serving the day-old copy while it refreshes in the
 * background: a week, so a platform being down at the moment the cache expires does not drop a card
 * back to the static fallback.
 *
 * Kept in its own file with no imports so the adapters can share it and `pnpm test` can still load
 * them directly (section 16: Node cannot resolve the `@/` alias).
 */
export const STATS_REVALIDATE = 86_400;

export const STATS_STALE = 604_800;
