"use client";

import type { ComponentType } from "react";

import { ArrowUpRight, ListChecks } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { CountUp } from "@/components/ui/CountUp";
import { StatsFreshness } from "@/components/ui/StatsFreshness";
import { BRAND_COLORS, CodeforcesMark, GitHubMark, LeetCodeMark } from "@/components/icons/brand";
import { RatingChart } from "./RatingChart";
import { SolvedRing } from "./SolvedRing";
import { useLiveStatsWhenNear } from "@/lib/useLiveStats";
import { platforms, problemSolvingRepo, type PlatformId } from "@/content/platforms";
import { filledStats, linkOnlyStats } from "@/content/stats";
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

/** "2026-10" as "October 2026", or nothing at all if the owner has not said when they checked. */
function monthLabel(month: string | undefined): string {
  if (!month) return "";
  const date = new Date(`${month}-01`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/**
 * A platform's icon and its own colour (D34). lucide has had no brand marks since v1, so these say
 * what the thing *is* — a trophy for contests, brackets for LeetCode, a checklist for CSES — drawn
 * in the service's colour on a white tile, which reads the same in both themes. CSES has no brand
 * colour, so it keeps the palette.
 */
const PROFILE_ICONS: Record<
  string,
  { Icon: ComponentType<{ className?: string }>; brand?: string }
> = {
  // The real marks, not stand-ins (T-150). Codeforces carries its own three colours inside the SVG,
  // so it needs no `brand`; LeetCode is one colour and takes it from the tile.
  codeforces: { Icon: CodeforcesMark },
  leetcode: { Icon: LeetCodeMark, brand: BRAND_COLORS.leetcode },
  // CSES has no mark and no brand colour, so it keeps the palette and a checklist.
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

  /**
   * A platform appears **once** (the T-140 rule): as a card if it has a figure, as a pill if all it
   * has so far is a link. So CSES is a link today and becomes a card the moment the owner types its
   * solved count in the studio, with nothing to change here.
   */
  const handEntered = filledStats();
  const profileLinks = [
    { ...platforms.codeforces, id: "codeforces" as string },
    { ...platforms.leetcode, id: "leetcode" as string },
    ...linkOnlyStats().map((stat) => ({
      id: stat.id,
      label: stat.label,
      handle: "",
      profileUrl: stat.url ?? "#",
    })),
  ];

  const announcement = loading
    ? "Checking the live problem solving stats."
    : Object.keys(stats).length > 0
      ? "Problem solving stats updated."
      : "";

  return (
    // This chapter is one long block inside its section wrapper, so it carries its own `stagger`
    // (T-153): the cards, the profile links and the table each arrive as you reach them.
    <div ref={ref} className="stagger">
      <p role="status" className="sr-only">
        {announcement}
      </p>

      <div className="stagger grid gap-5 lg:grid-cols-3">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-h3 font-semibold md:text-h3-lg">Codeforces</h3>
            <StatsFreshness stats={codeforces} loading={loading} className="text-muted" />
          </div>
          <p className="mt-3 font-display text-h2 font-bold tabular-nums">
            {typeof codeforces.rating === "number" ? <CountUp value={codeforces.rating} /> : "—"}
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
              <CountUp value={codeforces.solved.total} className="font-semibold text-ink" />{" "}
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
          <p className="mt-3 font-display text-h2 font-bold tabular-nums">
            {typeof solved?.total === "number" ? <CountUp value={solved.total} /> : "—"}
          </p>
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

        {/* Figures from a platform with no API (D32, T-077). They sit in the same grid as the
            fetched cards and in the same shape, but the top-right slot that carries a freshness
            line on those says **"entered by hand"** here. Same place, opposite claim: a reader who
            has learnt where to look for provenance finds it in both cases, and this card can never
            be mistaken for a live one, because it is the one thing it never says. */}
        {handEntered.map((stat) => (
          <Card key={stat.id}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-h3 font-semibold md:text-h3-lg">
                {stat.url ? (
                  <a
                    href={stat.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {stat.label}
                    <span className="sr-only"> profile, opens in a new tab</span>
                  </a>
                ) : (
                  stat.label
                )}
              </h3>
              <span className="shrink-0 text-ui text-muted">Entered by hand</span>
            </div>
            <p className="mt-3 font-display text-h2 font-bold tabular-nums">{stat.value}</p>
            <p className="text-ui text-muted">
              {[stat.note, monthLabel(stat.updated) && `checked ${monthLabel(stat.updated)}`]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </Card>
        ))}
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
              {/* A filled header row (T-161). The table was white text-on-white from its first row
                  to its last, so the column names read as another line of data rather than as the
                  thing that names the columns. The tint is the same token the chips use. */}
              <tr className="border-b border-line bg-tint/60 text-ui text-muted">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Contest
                </th>
                <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">
                  Rank
                </th>
                <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">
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
                    className="border-b border-line transition-colors last:border-0 hover:bg-tint/40"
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
                      {/* The judge as its own mark rather than its name: it is recognised faster
                          and it stops the cell being two words of grey text (T-150). */}
                      <span className="mt-0.5 flex items-center gap-1.5 text-ui text-muted">
                        <span className="inline-flex h-4 w-4 items-center justify-center">
                          {contest.platform === "leetcode" ? (
                            <LeetCodeMark
                              className="h-3.5 w-3.5"
                              // The mark's own colour, on the card's white (D34).
                            />
                          ) : (
                            <CodeforcesMark className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span className="sr-only">
                          {contest.platform === "leetcode" ? "LeetCode" : "Codeforces"},{" "}
                        </span>
                        {contest.date}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 text-ui tabular-nums sm:table-cell">
                      {contest.rank ?? "—"}
                    </td>
                    <td className="hidden px-4 py-3 text-ui tabular-nums sm:table-cell">
                      {typeof contest.solved === "number" ? (
                        <>
                          <span className="font-semibold text-ink">{contest.solved}</span>
                          {contest.total ? (
                            <span className="text-muted"> / {contest.total}</span>
                          ) : null}
                        </>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ui tabular-nums">{contest.rating}</td>
                    <td className="px-4 py-3 text-right">
                      {/* A pill rather than coloured text: the sign and the colour say the same
                          thing twice, which is how a number like this should read (1.4.1), and the
                          faint tint groups it without touching the 4.5:1 the text still measures. */}
                      {typeof delta === "number" ? (
                        <span
                          className={`inline-flex min-w-14 justify-center rounded-full px-2 py-0.5 text-ui font-semibold tabular-nums ${
                            gained ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
                          }`}
                        >
                          {gained ? "+" : ""}
                          {delta}
                        </span>
                      ) : (
                        <span className="text-ui text-muted">—</span>
                      )}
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
