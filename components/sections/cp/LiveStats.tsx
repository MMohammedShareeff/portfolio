"use client";

import { ArrowUpRight, Code2, ListChecks, Trophy } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatsFreshness } from "@/components/ui/StatsFreshness";
import { BRAND_COLORS, GitHubMark } from "@/components/icons/brand";
import { RatingChart } from "./RatingChart";
import { SolvedRing } from "./SolvedRing";
import { useLiveStatsWhenNear } from "@/lib/useLiveStats";
import { otherProfiles, platforms, problemSolvingRepo, type PlatformId } from "@/content/platforms";
import type { PlatformStats } from "@/lib/stats/types";

/**
 * Chapter 4's numbers, live (T-075, reshaped by T-140).
 *
 * **Why this is the client half of the chapter.** The headings and the topic chips are
 * server-rendered in `CompetitiveProgramming.tsx` and cost nothing. Everything in here is a number
 * that changes, so it is the one part that has to re-render in the browser.
 *
 * **It starts from the last known values, not a skeleton** (D30). The loading state is the
 * freshness line saying "Checking…", and the numbers swap in underneath. Nothing is ever shown as
 * live that is not: `source` on each response decides the wording.
 *
 * **GitHub is not here any more** (T-140). A contribution graph is about everything the owner
 * writes, not about problem solving, so it moved to the projects chapter. What belongs beside the
 * ratings is the **problem-solving repository**, which is where the solutions actually live.
 */
const PLATFORMS: readonly PlatformId[] = ["codeforces", "leetcode"];

/**
 * How many contests the judge-style table lists. The owner has 90 rated Codeforces rounds, and a
 * 90-row table inside a chapter is not a table anybody reads; the full history is one click away on
 * each profile, and the chart above already draws every point.
 */
const TABLE_ROWS = 8;

/**
 * A platform's icon and its own colour (D34). lucide has had no brand marks since v1, so these say
 * what the thing *is* — a trophy for contests, brackets for LeetCode, a checklist for CSES — drawn
 * in the service's colour on a white tile, which reads the same in both themes. CSES has no brand
 * colour, so it keeps the palette.
 */
const PROFILE_ICONS: Record<string, { Icon: typeof Trophy; brand?: string }> = {
  codeforces: { Icon: Trophy, brand: BRAND_COLORS.codeforces },
  leetcode: { Icon: Code2, brand: BRAND_COLORS.leetcode },
  cses: { Icon: ListChecks },
};

export function LiveStats({
  fallback,
}: {
  /** What the server rendered: `content/platforms.ts`, until a response replaces it. */
  fallback: { codeforces: PlatformStats; leetcode: PlatformStats };
}) {
  const { ref, stats, loading } = useLiveStatsWhenNear("cp", PLATFORMS);

  const codeforces = stats.codeforces ?? fallback.codeforces;
  const leetcode = stats.leetcode ?? fallback.leetcode;

  const solved = leetcode.solved;
  const ratingHistory = codeforces.history ?? [];

  /**
   * **One table, both judges** (T-140). Each row carries the platform that ran it, so Codeforces
   * and LeetCode contests interleave by date, newest first. `solved` is filled only where the
   * platform publishes it, which today means LeetCode: Codeforces's rating endpoint does not say
   * how many problems you solved, and the column shows a dash rather than inventing a zero.
   */
  const contests = [...(codeforces.history ?? []), ...(leetcode.history ?? [])]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, TABLE_ROWS);

  const profileLinks = [
    { ...platforms.codeforces, id: "codeforces" as string },
    { ...platforms.leetcode, id: "leetcode" as string },
    ...otherProfiles,
  ];

  const announcement = loading
    ? "Checking the live problem solving stats."
    : Object.keys(stats).length > 0
      ? "Problem solving stats updated."
      : "";

  return (
    <div ref={ref}>
      <p role="status" className="sr-only">
        {announcement}
      </p>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-h3 font-semibold md:text-h3-lg">Codeforces</h3>
            <StatsFreshness stats={codeforces} loading={loading} className="text-muted" />
          </div>
          <p className="mt-3 font-display text-h2 font-bold tabular-nums">
            {codeforces.rating ?? "—"}
          </p>
          <p className="text-ui text-muted">
            {[codeforces.rank, codeforces.maxRating ? `peak ${codeforces.maxRating}` : null]
              .filter(Boolean)
              .join(" · ") || "No rated contests yet"}
          </p>
          {/* Problems solved here too, counted from the submission list (T-146). It is the bigger
              number of the two platforms, so leaving it off understated the whole chapter. */}
          {typeof codeforces.solved?.total === "number" ? (
            <p className="mt-1 text-ui text-muted">
              <span className="font-semibold text-ink tabular-nums">{codeforces.solved.total}</span>{" "}
              problems solved
            </p>
          ) : null}
          {ratingHistory.length > 0 ? <RatingChart history={ratingHistory} /> : null}
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-h3 font-semibold md:text-h3-lg">LeetCode</h3>
            <StatsFreshness stats={leetcode} loading={loading} className="text-muted" />
          </div>
          {/* The headline is the number solved, which is what this platform is for. A contest
              rating appears only once there is one: LeetCode returns null until the first. */}
          <p className="mt-3 font-display text-h2 font-bold tabular-nums">{solved?.total ?? "—"}</p>
          <p className="text-ui text-muted">
            problems solved
            {typeof leetcode.rating === "number" ? ` · contest rating ${leetcode.rating}` : ""}
          </p>
          {solved ? <SolvedRing solved={solved} /> : null}
        </Card>

        {/* Where the solutions live. This replaces the GitHub activity card, which moved to the
            projects chapter: a contribution graph is about everything, this is about this. */}
        <Card>
          <div className="flex items-start gap-3">
            <span className="rounded-xl bg-tint p-2 text-ink">
              <GitHubMark className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-h3 font-semibold md:text-h3-lg">
                <a
                  href={problemSolvingRepo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  {problemSolvingRepo.label}
                  <span className="sr-only"> repository on GitHub, opens in a new tab</span>
                </a>
              </h3>
              <p className="text-ui text-muted">{problemSolvingRepo.description}</p>
            </div>
          </div>
          <p className="mt-4 max-w-(--container-prose) text-body text-muted">
            Every problem I solve goes here: the solution, and the note explaining why it works.
          </p>
        </Card>
      </div>

      {/* The profiles, as links you can see rather than a line of small text. */}
      <ul className="mt-6 flex flex-wrap gap-3">
        {profileLinks.map((profile) => {
          const { Icon, brand } = PROFILE_ICONS[profile.id] ?? { Icon: ListChecks };
          return (
            <li key={profile.id}>
              <a
                href={profile.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pr-4 pl-2 text-ui font-semibold transition-colors hover:border-gold"
              >
                <span
                  className={
                    brand
                      ? "inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-white"
                      : "inline-flex h-7 w-7 items-center justify-center rounded-full bg-tint text-ink"
                  }
                  style={brand ? { color: brand } : undefined}
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
                {profile.label}
                <span className="font-normal text-muted">{profile.handle}</span>
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 text-muted" />
                <span className="sr-only">, opens in a new tab</span>
              </a>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-12 font-display text-h3 font-semibold md:text-h3-lg">Recent contests</h3>
      {contests.length > 0 ? (
        <div className="mt-4 overflow-x-auto rounded-(--radius-card) border border-line bg-surface">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">
              The last {contests.length} rated contests across Codeforces and LeetCode, newest
              first, with the judge, rank, problems solved where the platform reports it, new rating
              and rating change. Each contest name links to the contest itself.
            </caption>
            <thead>
              <tr className="border-b border-line text-ui text-muted">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Contest
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Rank
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Solved
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Rating
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Change
                </th>
              </tr>
            </thead>
            <tbody>
              {contests.map((contest) => {
                const delta = contest.delta;
                const gained = (delta ?? 0) >= 0;
                return (
                  <tr
                    key={`${contest.platform}-${contest.date}-${contest.contest}`}
                    className="border-b border-line last:border-0"
                  >
                    <td className="px-4 py-3">
                      {contest.url ? (
                        <a
                          href={contest.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/open inline-flex items-start gap-1.5 font-semibold hover:underline"
                        >
                          {contest.contest}
                          {/* The owner asked for "a button to open the contest directly". The row's
                              name is the button, and this says so instead of waiting for a hover. */}
                          <ArrowUpRight
                            aria-hidden="true"
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted group-hover/open:text-ink"
                          />
                          <span className="sr-only">, opens the contest in a new tab</span>
                        </a>
                      ) : (
                        <span className="font-semibold">{contest.contest}</span>
                      )}
                      <span className="block text-ui text-muted">
                        {contest.platform === "leetcode" ? "LeetCode" : "Codeforces"} ·{" "}
                        {contest.date}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ui tabular-nums">{contest.rank ?? "—"}</td>
                    <td className="px-4 py-3 text-ui tabular-nums">
                      {typeof contest.solved === "number"
                        ? `${contest.solved}${contest.total ? ` / ${contest.total}` : ""}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-ui tabular-nums">{contest.rating}</td>
                    <td
                      className={`px-4 py-3 text-right font-semibold tabular-nums ${
                        typeof delta !== "number"
                          ? "text-muted"
                          : gained
                            ? "text-success"
                            : "text-danger"
                      }`}
                    >
                      {typeof delta === "number" ? `${gained ? "+" : ""}${delta}` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-4 text-body text-muted">No rated contests to show yet.</p>
      )}
    </div>
  );
}
