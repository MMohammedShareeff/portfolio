"use client";

import { StatsFreshness } from "@/components/ui/StatsFreshness";
import { CountUp } from "@/components/ui/CountUp";
import { GitHubMark } from "@/components/icons/brand";
import { ContributionHeatmap } from "@/components/sections/cp/ContributionHeatmap";
import { useLiveStatsWhenNear } from "@/lib/useLiveStats";
import { platforms, type PlatformId } from "@/content/platforms";
import type { PlatformStats } from "@/lib/stats/types";

/**
 * What the owner has been building, under the project cards (T-140).
 *
 * **Why it is here and not in chapter 4.** A contribution graph counts everything: this portfolio,
 * a half-finished experiment, a README fix. That is a picture of *building things*, which is what
 * the projects chapter is about. Chapter 4 is about problem solving, and what belongs there is the
 * problem-solving repository, not an aggregate of all activity.
 *
 * **The heatmap only appears when it is real.** The calendar is GitHub's GraphQL API, which needs
 * `GITHUB_TOKEN`; without it there is no calendar and none is invented (CLAUDE.md section 11). The
 * repository count survives, because that one is in the fallback and is a real number.
 */
const PLATFORMS: readonly PlatformId[] = ["github"];

export function GitHubActivity({ fallback }: { fallback: PlatformStats }) {
  const { ref, stats, loading } = useLiveStatsWhenNear("projects", PLATFORMS);
  const github = stats.github ?? fallback;
  const calendar = github.calendar?.length ? github.calendar : null;

  return (
    <div
      ref={ref}
      className="mt-10 rounded-(--radius-card) border border-line bg-surface p-5 md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-tint p-2 text-ink">
            <GitHubMark className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-h3 font-semibold md:text-h3-lg">
              <a
                href={platforms.github.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                {platforms.github.handle}
                <span className="sr-only"> on GitHub, opens in a new tab</span>
              </a>
            </h3>
            <p className="text-ui text-muted">
              {typeof github.repos === "number" ? (
                <>
                  <CountUp value={github.repos} className="font-semibold text-ink" /> public{" "}
                  {github.repos === 1 ? "repository" : "repositories"}
                </>
              ) : (
                "Public repositories"
              )}
            </p>
          </div>
        </div>
        <StatsFreshness stats={github} loading={loading} className="text-muted" />
      </div>

      {calendar ? <ContributionHeatmap days={calendar} /> : null}
    </div>
  );
}
