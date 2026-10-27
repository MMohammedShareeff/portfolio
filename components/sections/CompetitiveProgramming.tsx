import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { RatingChart } from "./cp/RatingChart";
import { SolvedRing } from "./cp/SolvedRing";
import { ContributionHeatmap } from "./cp/ContributionHeatmap";
import { chapterById } from "@/content/chapters";
import { favouriteTopics, githubCalendar, platforms } from "@/content/platforms";

const chapter = chapterById("cp");

const codeforces = platforms.codeforces.fallback;
const leetcode = platforms.leetcode.fallback;
const history = codeforces.history ?? [];
/** Newest first, the way a judge lists your last contests. */
const contests = [...history].reverse();

/**
 * T-044. Built entirely from the static fallback data in `platforms.ts`.
 *
 * Every card carries a freshness marker. Because nothing here is live yet, each one reads
 * "static" rather than showing the "Live" dot, so the page never claims to be up to date when it
 * is not. T-070 to T-074 swap in the cached proxy and turn the dot on.
 *
 * Chess is deliberately absent: it belongs in the chess room, not here (decision D8).
 */
function Freshness() {
  return (
    <span className="inline-flex items-center gap-1.5 text-ui text-muted">
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-muted" />
      {/* TODO(T-070): show a live dot and "updated Xh ago" once the stats proxy is in. */}
      Static sample data
    </span>
  );
}

export default function CompetitiveProgramming() {
  return (
    <div className="mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader id="cp-heading" label={chapter.label} title={chapter.title} />

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-h3 font-semibold md:text-h3-lg">Codeforces</h3>
            <Freshness />
          </div>
          <p className="mt-3 font-display text-h2 font-bold">{codeforces.rating}</p>
          <p className="text-ui text-muted">
            {codeforces.rank} · peak {codeforces.maxRating}
          </p>
          {history.length > 0 ? <RatingChart history={history} /> : null}
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-h3 font-semibold md:text-h3-lg">LeetCode</h3>
            <Freshness />
          </div>
          {leetcode.solved ? <SolvedRing solved={leetcode.solved} /> : null}
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-h3 font-semibold md:text-h3-lg">GitHub</h3>
            <Freshness />
          </div>
          <ContributionHeatmap days={githubCalendar} />
        </Card>
      </div>

      <h3 className="mt-12 font-display text-h3 font-semibold md:text-h3-lg">Recent contests</h3>
      <div className="mt-4 overflow-x-auto rounded-(--radius-card) border border-line bg-surface">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">
            The last {contests.length} rated Codeforces contests, newest first, with rank, problems
            solved and rating change.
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
                <tr key={contest.date} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    <span className="font-semibold">{contest.contest}</span>
                    <span className="block text-ui text-muted">{contest.date}</span>
                  </td>
                  <td className="px-4 py-3 text-ui">{contest.rank}</td>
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

      <h3 className="mt-12 font-display text-h3 font-semibold md:text-h3-lg">Favourite topics</h3>
      <ul className="mt-4 flex flex-wrap gap-2">
        {favouriteTopics.map((topic) => (
          <li key={topic}>
            <Chip>{topic}</Chip>
          </li>
        ))}
      </ul>
    </div>
  );
}
