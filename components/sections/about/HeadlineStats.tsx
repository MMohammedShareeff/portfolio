"use client";

import { StatTile } from "@/components/ui/StatTile";
import { useLiveStatsWhenNear } from "@/lib/useLiveStats";
import type { PlatformId } from "@/content/platforms";
import type { PlatformStats } from "@/lib/stats/types";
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

/** The one figure a tile wants out of a whole response. */
function liveValue(stats: PlatformStats | undefined, read: "rating" | "solved") {
  const value = read === "rating" ? stats?.rating : stats?.solved?.total;
  return typeof value === "number" ? `${value}` : undefined;
}

export function HeadlineStats({ stats: headlineStats }: { stats: HeadlineStat[] }) {
  const { ref, stats } = useLiveStatsWhenNear<HTMLUListElement>("about", PLATFORMS);

  return (
    <ul ref={ref} className="grid grid-cols-2 gap-4">
      {headlineStats.map((stat) => {
        const live = stat.live ? liveValue(stats[stat.live.platform], stat.live.read) : undefined;
        return (
          <li key={stat.id}>
            <StatTile value={live ?? stat.value} label={stat.label} />
          </li>
        );
      })}
    </ul>
  );
}
