import { cn } from "@/lib/cn";
import { dayOf } from "@/lib/stats/read";
import type { PlatformStats } from "@/lib/stats/types";

type Contest = NonNullable<PlatformStats["history"]>[number];

/** "Educational Codeforces Round 195 (Rated for Div. 2)" says "Codeforces" and "Rated" for nobody. */
const shortName = (name = "Contest") =>
  name
    .replace("Educational Codeforces Round", "Educational Round")
    .replace("(Rated for ", "(")
    .replace(/ \(Codeforces Round \d+, .*\)$/, "");

/** The latest rated contests. On a phone it keeps the three columns that say how each one went. */
export function ContestTable({ contests }: { contests: Contest[] }) {
  const wide = "hidden sm:table-cell";
  const right = "text-right tabular-nums";
  const cell = "px-3.5 py-4 sm:px-5";

  return (
    <div className="mt-6 overflow-hidden rounded-2xl bg-surface">
      <table className="w-full border-collapse text-left text-[1rem]">
        <caption className="sr-only">
          The latest {contests.length} rated contests, newest first
        </caption>
        <thead className="text-ui text-muted">
          <tr className="border-b border-line">
            <th scope="col" className={cn(cell, "font-semibold")}>
              Contest
            </th>
            <th scope="col" className={cn(cell, wide, "font-semibold")}>
              Date
            </th>
            <th scope="col" className={cn(cell, wide, right, "font-semibold")}>
              Rank
            </th>
            <th scope="col" className={cn(cell, wide, right, "font-semibold")}>
              Solved
            </th>
            <th scope="col" className={cn(cell, right, "font-semibold")}>
              Rating
            </th>
            <th scope="col" className={cn(cell, right, "font-semibold")}>
              Change
            </th>
          </tr>
        </thead>
        <tbody>
          {contests.map((contest) => (
            <tr
              key={`${contest.platform}-${contest.date}-${contest.contest}`}
              className="border-b border-line last:border-0"
            >
              <th scope="row" className={cn(cell, "font-bold")}>
                {contest.url ? (
                  <a
                    href={contest.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {shortName(contest.contest)}
                  </a>
                ) : (
                  shortName(contest.contest)
                )}
                <span className="block text-ui font-normal text-muted sm:hidden">
                  {dayOf(contest.date)}
                </span>
              </th>
              <td className={cn(cell, wide, "whitespace-nowrap text-muted")}>
                {dayOf(contest.date)}
              </td>
              <td className={cn(cell, wide, right)}>{contest.rank ?? "–"}</td>
              <td className={cn(cell, wide, right)}>{contest.solved ?? "–"}</td>
              <td className={cn(cell, right, "font-bold")}>{contest.rating}</td>
              <td
                className={cn(
                  cell,
                  right,
                  "font-bold",
                  contest.delta === undefined
                    ? "text-muted"
                    : contest.delta >= 0
                      ? "text-success"
                      : "text-danger",
                )}
              >
                {contest.delta === undefined
                  ? "–"
                  : contest.delta >= 0
                    ? `+${contest.delta}`
                    : `−${Math.abs(contest.delta)}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
