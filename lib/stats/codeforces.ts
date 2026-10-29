import type { RawPlatformStats } from "./types";
import { STATS_SUBMISSIONS_TTL, STATS_TTL } from "./cache.ts";

/**
 * Codeforces (T-071, CLAUDE.md section 11). The official API, two calls:
 *
 *   user.info?handles={h}    rating, max rating, rank
 *   user.rating?handle={h}   every rated contest, which is both the chart and the table
 *
 * `normalizeCodeforces` is exported separately from the fetching so it can be tested against a
 * saved response with no network (`scripts/stats.test.mjs`). Every adapter in this folder is split
 * the same way, and keeps to relative imports so Node can run it directly.
 */

type CodeforcesUser = {
  handle?: string;
  rating?: number;
  maxRating?: number;
  rank?: string;
};

type CodeforcesContest = {
  contestId?: number;
  contestName?: string;
  rank?: number;
  oldRating?: number;
  newRating?: number;
  ratingUpdateTimeSeconds?: number;
};

type CodeforcesSubmission = {
  verdict?: string;
  problem?: { contestId?: number; index?: string };
  author?: { participantType?: string };
};

/**
 * What the submission list is for (T-146).
 *
 * `user.rating` says how a contest went but not how much of it you solved, and
 * `contest.standings` refuses to answer for a single handle (it only serves the whole scoreboard,
 * which is megabytes per contest). `user.status` is the one call that gives both numbers the
 * chapter wants:
 *
 *   - **problems solved**, counted as *distinct* problems with an `OK` verdict, because a problem
 *     solved on the third attempt is one problem, not three;
 *   - **solved per contest**, counted only from `CONTESTANT` submissions, so practising a round
 *     afterwards does not inflate what happened on the day.
 *
 * A problem is identified by contest **and** index: "2276/C" is not "2245/C".
 */
function countSolved(submissions: CodeforcesSubmission[] | undefined) {
  const distinct = new Set<string>();
  const perContest = new Map<number, Set<string>>();

  for (const submission of submissions ?? []) {
    if (submission.verdict !== "OK") continue;
    const contestId = submission.problem?.contestId;
    const index = submission.problem?.index;
    if (typeof contestId !== "number" || !index) continue;

    distinct.add(`${contestId}/${index}`);
    if (submission.author?.participantType === "CONTESTANT") {
      const solved = perContest.get(contestId) ?? new Set<string>();
      solved.add(index);
      perContest.set(contestId, solved);
    }
  }

  return { total: distinct.size, perContest };
}

export function normalizeCodeforces(
  handle: string,
  user: CodeforcesUser | undefined,
  contests: CodeforcesContest[] | undefined,
  submissions?: CodeforcesSubmission[],
  now = new Date(),
): RawPlatformStats {
  const solvedCounts = countSolved(submissions);
  const history = (contests ?? [])
    .filter((contest) => typeof contest.newRating === "number")
    .map((contest) => ({
      date: new Date((contest.ratingUpdateTimeSeconds ?? 0) * 1000).toISOString().slice(0, 10),
      rating: contest.newRating as number,
      contest: contest.contestName,
      rank: contest.rank,
      platform: "codeforces",
      // The contest's own page, so the table can open it. Codeforces gives the id, and the URL is
      // the same shape for every round.
      url: contest.contestId ? `https://codeforces.com/contest/${contest.contestId}` : undefined,
      // How much of the round was actually solved, from the submission list. Undefined rather than
      // 0 when there are no submissions to count from, so the table shows a dash instead of
      // claiming a blank round (T-146).
      solved:
        typeof contest.contestId === "number"
          ? solvedCounts.perContest.get(contest.contestId)?.size
          : undefined,
      // Codeforces gives both ratings rather than the change, so the delta is derived.
      delta:
        typeof contest.oldRating === "number"
          ? (contest.newRating as number) - contest.oldRating
          : undefined,
    }));

  return {
    platform: "codeforces",
    handle,
    // The contest list is the better source for the current rating when both exist: user.info can
    // lag by a few minutes after a round is rolled back and recalculated.
    rating: history.at(-1)?.rating ?? user?.rating,
    // Never 0: an account that has not competed has *no* max rating, and reducing an empty
    // history to 0 would put a number on the page that nobody ever earned.
    maxRating:
      user?.maxRating ??
      (history.length > 0 ? Math.max(...history.map((entry) => entry.rating)) : undefined),
    rank: user?.rank,
    // Distinct problems with an accepted verdict. Left out entirely when there is nothing to count,
    // so "no submissions fetched" never reads as "solved nothing".
    ...(solvedCounts.total > 0 ? { solved: { total: solvedCounts.total } } : {}),
    history,
    updatedAt: now.toISOString(),
    ok: true,
  };
}

export async function fetchCodeforces(handle: string): Promise<RawPlatformStats> {
  const [info, rating, status] = await Promise.all([
    fetchJson(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
    fetchJson(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`),
    // The submission list, for the solved counts. **Allowed to fail on its own**: it is the biggest
    // response of the three (about a megabyte for 2,000 submissions), and a rating with no solved
    // count is worth far more than no card at all. `count` is capped so a very active account
    // cannot turn this into an unbounded download.
    fetchJson(
      `https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=10000`,
      STATS_SUBMISSIONS_TTL,
    ).catch(() => undefined),
  ]);

  // Codeforces answers 200 with { status: "FAILED" } for a handle that does not exist, so the
  // status field is the real check, not the HTTP code.
  if (info?.status !== "OK") {
    throw new Error(`Codeforces: ${info?.comment ?? "user.info failed"}`);
  }

  const user = (info.result as CodeforcesUser[] | undefined)?.[0];
  const contests = rating?.status === "OK" ? (rating.result as CodeforcesContest[]) : [];
  const submissions =
    status?.status === "OK" ? (status.result as CodeforcesSubmission[]) : undefined;

  return normalizeCodeforces(handle, user, contests, submissions);
}

async function fetchJson(url: string, revalidate: number = STATS_TTL.codeforces) {
  const response = await fetch(url, {
    // Shared by every visitor, and per call rather than per site: the rating is worth two minutes,
    // the submission list is not (T-151, CLAUDE.md section 11).
    next: { revalidate },
    headers: { accept: "application/json" },
  });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return (await response.json()) as { status?: string; comment?: string; result?: unknown };
}
