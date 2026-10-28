"use client";

import { Card } from "@/components/ui/Card";
import { StatsFreshness } from "@/components/ui/StatsFreshness";
import { RatingChart } from "./RatingChart";
import { SolvedRing } from "./SolvedRing";
import { ContributionHeatmap } from "./ContributionHeatmap";
import { useLiveStatsWhenNear } from "@/lib/useLiveStats";
import type { PlatformId } from "@/content/platforms";
import type { PlatformStats } from "@/lib/stats/types";

/**
 * Chapter 4's numbers, live (T-075, CLAUDE.md sections 8 and 11).
 *
 * **Why this is the client half of the chapter.** The headings, the topic chips and the layout are
 * server-rendered in `CompetitiveProgramming.tsx` and cost nothing. Everything in here is a number
 * that changes, so it is the one part that has to be able to re-render in the browser.
 *
 * **It starts from the fallback, not from a skeleton** (decision D30). The server already rendered
 * real numbers from `content/platforms.ts`, so replacing them with grey blocks while a fetch runs
 * would hide readable content, shift the layout and tell the visitor less than the thing it
 * replaced. The loading state is the freshness line saying "Checking…", and the numbers swap in
 * underneath when the response lands. Nothing is ever presented as live that is not: the
 * `source` on each response decides the wording, and the static fallback says it is a sample.
 *
 * The fetch is triggered by the chapter nearing the viewport, 400px out (CLAUDE.md section 8
 * point 6), so a visitor who never scrolls this far costs no requests at all.
 */
const PLATFORMS: readonly PlatformId[] = ["codeforces", "leetcode", "github"];

/**
 * How many contests the judge-style table lists. The placeholder history had eight, so this was
 * invisible until a real handle answered: `tourist` has 310 rated contests, and a 310-row table
 * inside a chapter is not a table anybody reads. The chart keeps the whole history, because a
 * rating line is the one place where all of it is the point.
 */
const TABLE_ROWS = 8;

export function LiveStats({
  fallback,
  staticCalendar,
}: {
  /** What the server rendered: `content/platforms.ts`, until a response replaces it. */
  fallback: { codeforces: PlatformStats; leetcode: PlatformStats; github: PlatformStats };
  /** The stand-in contribution calendar, used until GitHub answers with a real one. */
  staticCalendar: { date: string; count: number }[];
}) {
  const { ref, stats, loading } = useLiveStatsWhenNear("cp", PLATFORMS);

  const codeforces = stats.codeforces ?? fallback.codeforces;
  const leetcode = stats.leetcode ?? fallback.leetcode;
  const github = stats.github ?? fallback.github;

  const history = codeforces.history ?? [];
  /** Newest first, the way a judge lists your last contests. */
  const contests = [...history].reverse().slice(0, TABLE_ROWS);
  const calendar = github.calendar?.length ? github.calendar : staticCalendar;
  const solved = leetcode.solved;

  /** Only the parts that exist: an unrated account has no rank and no peak (T-071). */
  const codeforcesMeta = [
    codeforces.rank,
    codeforces.maxRating ? `peak ${codeforces.maxRating}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  /**
   * One announcement for the chapter, rather than three cards each announcing themselves, and it
   * says how the check ended rather than leaving a screen reader on "Checking…" forever. Empty
   * until something happens, so it announces nothing on first paint.
   */
  const announcement = loading
    ? "Checking the live competitive programming stats."
    : Object.keys(stats).length > 0
      ? "Competitive programming stats updated."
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
          <p className="text-ui text-muted">{codeforcesMeta || "No rated contests yet"}</p>
          {history.length > 0 ? <RatingChart history={history} /> : null}
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-h3 font-semibold md:text-h3-lg">LeetCode</h3>
            <StatsFreshness stats={leetcode} loading={loading} className="text-muted" />
          </div>
          {solved ? (
            <SolvedRing solved={solved} />
          ) : (
            <p className="mt-3 text-ui text-muted">No solved problems to show yet.</p>
          )}
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-h3 font-semibold md:text-h3-lg">GitHub</h3>
            <StatsFreshness stats={github} loading={loading} className="text-muted" />
          </div>
          {typeof github.repos === "number" ? (
            <p className="mt-3 text-ui text-muted">
              {github.repos} public {github.repos === 1 ? "repository" : "repositories"}
            </p>
          ) : null}
          <ContributionHeatmap days={calendar} />
        </Card>
      </div>

      <h3 className="mt-12 font-display text-h3 font-semibold md:text-h3-lg">Recent contests</h3>
      {contests.length > 0 ? (
        <div className="mt-4 overflow-x-auto rounded-(--radius-card) border border-line bg-surface">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">
              The last {contests.length} rated Codeforces contests, newest first, with rank, new
              rating and rating change.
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
                  Rating
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Change
                </th>
              </tr>
            </thead>
            <tbody>
              {contests.map((contest) => {
                const delta = contest.delta ?? 0;
                const gained = delta >= 0;
                return (
                  <tr
                    key={`${contest.date}-${contest.contest}`}
                    className="border-b border-line last:border-0"
                  >
                    <td className="px-4 py-3">
                      <span className="font-semibold">{contest.contest}</span>
                      <span className="block text-ui text-muted">{contest.date}</span>
                    </td>
                    <td className="px-4 py-3 text-ui">{contest.rank ?? "—"}</td>
                    <td className="px-4 py-3 text-ui">{contest.rating}</td>
                    <td
                      className={`px-4 py-3 text-right font-semibold ${gained ? "text-success" : "text-danger"}`}
                    >
                      {gained ? "+" : ""}
                      {delta}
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
