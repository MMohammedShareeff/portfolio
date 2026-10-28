"use client";

import { StatTile } from "@/components/ui/StatTile";
import { useLiveStatsWhenNear, type LiveStats } from "@/lib/useLiveStats";
import type { PlatformId } from "@/content/platforms";

import type { HeadlineStat } from "@/content/stats";

/**
 * Chapter 1's 2x2 grid of tiles (T-041), reading the live figures since T-076.
 *
 * **Why these tiles fetch too.** Two of the four are a platform's number, and chapter 4 shows the
 * same two further down the page. Leaving these on the static fallback meant a visitor who scrolled
 * back up saw "540 problems solved" above and a different count below, which is worse than either
 * number alone. The fetch is shared (`lib/useLiveStats.ts`), so the page still asks each platform
 * at most once however many sections want it.
 *
 * **No freshness marker here, on purpose.** A tile is a summary, and four dots and four timestamps
 * would bury the four numbers they describe. The tiles claim nothing about their own age; chapter 4
 * and the chess room are where a number carries its provenance (CLAUDE.md section 11), and these
 * tiles agree with them as soon as the response lands.
 *
 * The two content-derived tiles, projects and awards, are unaffected: they are counted from the
 * collections at build time and are exactly as current as the site itself.
 */
const PLATFORMS: readonly PlatformId[] = ["codeforces", "leetcode"];

/**
 * The figure a tile wants, across the platforms it named (T-146).
 *
 * `solved` is a **sum**: problems solved means all of them, and Codeforces and LeetCode each report
 * their own. `rating` takes the first platform that has one, because two contest ratings from two
 * different systems cannot be added. Either way, a platform that has not answered contributes
 * nothing rather than a zero, and if none answered the tile keeps what the server rendered.
 */
function liveValue(
  stats: LiveStats,
  platformIds: PlatformId[],
  read: "rating" | "solved",
): string | undefined {
  const values = platformIds
    .map((id) => (read === "rating" ? stats[id]?.rating : stats[id]?.solved?.total))
    .filter((value): value is number => typeof value === "number");

  if (values.length === 0) return undefined;
  return `${read === "solved" ? values.reduce((sum, value) => sum + value, 0) : values[0]}`;
}

export function HeadlineStats({ stats: headlineStats }: { stats: HeadlineStat[] }) {
  const { ref, stats } = useLiveStatsWhenNear<HTMLUListElement>("about", PLATFORMS);

  return (
    <ul ref={ref} className="grid grid-cols-2 gap-4">
      {headlineStats.map((stat) => {
        const live = stat.live ? liveValue(stats, stat.live.platforms, stat.live.read) : undefined;
        return (
          <li key={stat.id}>
            <StatTile value={live ?? stat.value} label={stat.label} />
          </li>
        );
      })}
    </ul>
  );
}
