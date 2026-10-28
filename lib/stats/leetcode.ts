import type { RawPlatformStats } from "./types";
import { STATS_REVALIDATE } from "./cache.ts";

/**
 * LeetCode (T-072, CLAUDE.md section 11).
 *
 * **Unofficial.** There is no public documented API, so this posts to the GraphQL endpoint the site
 * itself uses. It can change or start refusing requests without notice, which is exactly why the
 * fallback chain exists: when this throws, the route serves the last good value or the static one
 * and the card stops claiming to be live.
 *
 * Server-side only, because the browser is blocked by CORS (D11 would require that anyway).
 */

const QUERY = `query userProblemsSolved($username: String!) {
  matchedUser(username: $username) {
    submitStatsGlobal { acSubmissionNum { difficulty count } }
  }
  userContestRanking(username: $username) { attendedContestsCount rating }
  userContestRankingHistory(username: $username) {
    attended
    rating
    ranking
    problemsSolved
    totalProblems
    contest { title titleSlug startTime }
  }
}`;

type AcSubmission = { difficulty?: string; count?: number };

type ContestRow = {
  attended?: boolean;
  rating?: number;
  ranking?: number;
  problemsSolved?: number;
  totalProblems?: number;
  contest?: { title?: string; titleSlug?: string; startTime?: number };
};

type ContestRanking = { attendedContestsCount?: number; rating?: number };

/**
 * The weekly and biweekly contests the account actually entered (T-140).
 *
 * LeetCode returns a row for **every contest that has ever run**, several hundred of them, with
 * `attended: false` on the ones you skipped, so the first thing to do is throw those away. What is
 * left is the only per-contest "problems solved" figure on the site: Codeforces does not publish
 * one, which is why that column is empty for its rows.
 *
 * `rating` comes back as a float like 1502.34; a rating is shown as a whole number everywhere else,
 * so it is rounded here rather than in the component.
 */
function contestHistory(rows: ContestRow[] | undefined) {
  return (rows ?? [])
    .filter((row) => row.attended && row.contest?.title)
    .map((row) => ({
      date: new Date((row.contest?.startTime ?? 0) * 1000).toISOString().slice(0, 10),
      rating: Math.round(row.rating ?? 0),
      contest: row.contest?.title,
      rank: row.ranking,
      platform: "leetcode",
      url: row.contest?.titleSlug
        ? `https://leetcode.com/contest/${row.contest.titleSlug}`
        : undefined,
      solved: row.problemsSolved,
      total: row.totalProblems,
    }));
}

export function normalizeLeetCode(
  handle: string,
  counts: AcSubmission[] | undefined,
  contests?: { rows?: ContestRow[]; ranking?: ContestRanking | null },
  now = new Date(),
): RawPlatformStats {
  if (!counts || counts.length === 0) throw new Error("LeetCode: no submission counts");

  const by = (difficulty: string) =>
    counts.find((entry) => entry.difficulty?.toLowerCase() === difficulty)?.count;

  const easy = by("easy") ?? 0;
  const medium = by("medium") ?? 0;
  const hard = by("hard") ?? 0;
  // LeetCode includes an "All" row. Trusting it over the sum would double-count if the shape ever
  // changes, so the sum is the source and "All" is only a sanity check.
  const total = by("all") ?? easy + medium + hard;

  const history = contestHistory(contests?.rows);
  // `userContestRanking` is null until the first contest, so an account that only practises has no
  // contest rating rather than a rating of zero: the same rule as Codeforces's max rating (T-071).
  const rating = contests?.ranking?.rating ? Math.round(contests.ranking.rating) : undefined;

  return {
    platform: "leetcode",
    handle,
    rating,
    solved: { total: easy + medium + hard || total, easy, medium, hard },
    ...(history.length > 0 ? { history } : {}),
    updatedAt: now.toISOString(),
    ok: true,
  };
}

export async function fetchLeetCode(handle: string): Promise<RawPlatformStats> {
  const response = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      // Without a Referer LeetCode answers 403 more often than not.
      referer: `https://leetcode.com/${handle}/`,
    },
    body: JSON.stringify({ query: QUERY, variables: { username: handle } }),
    next: { revalidate: STATS_REVALIDATE },
  });

  if (!response.ok) throw new Error(`LeetCode answered ${response.status}`);

  const body = (await response.json()) as {
    data?: {
      matchedUser?: { submitStatsGlobal?: { acSubmissionNum?: AcSubmission[] } } | null;
      userContestRanking?: ContestRanking | null;
      userContestRankingHistory?: ContestRow[] | null;
    };
    errors?: { message?: string }[];
  };

  if (body.errors?.length) throw new Error(`LeetCode: ${body.errors[0]?.message}`);
  if (!body.data?.matchedUser) throw new Error(`LeetCode: no user named ${handle}`);

  return normalizeLeetCode(handle, body.data.matchedUser.submitStatsGlobal?.acSubmissionNum, {
    rows: body.data.userContestRankingHistory ?? undefined,
    ranking: body.data.userContestRanking,
  });
}
