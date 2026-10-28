import type { RawPlatformStats } from "./types";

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
  contestName?: string;
  rank?: number;
  oldRating?: number;
  newRating?: number;
  ratingUpdateTimeSeconds?: number;
};

export function normalizeCodeforces(
  handle: string,
  user: CodeforcesUser | undefined,
  contests: CodeforcesContest[] | undefined,
  now = new Date(),
): RawPlatformStats {
  const history = (contests ?? [])
    .filter((contest) => typeof contest.newRating === "number")
    .map((contest) => ({
      date: new Date((contest.ratingUpdateTimeSeconds ?? 0) * 1000).toISOString().slice(0, 10),
      rating: contest.newRating as number,
      contest: contest.contestName,
      rank: contest.rank,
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
    history,
    updatedAt: now.toISOString(),
    ok: true,
  };
}

export async function fetchCodeforces(handle: string): Promise<RawPlatformStats> {
  const [info, rating] = await Promise.all([
    fetchJson(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
    fetchJson(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`),
  ]);

  // Codeforces answers 200 with { status: "FAILED" } for a handle that does not exist, so the
  // status field is the real check, not the HTTP code.
  if (info?.status !== "OK") {
    throw new Error(`Codeforces: ${info?.comment ?? "user.info failed"}`);
  }

  const user = (info.result as CodeforcesUser[] | undefined)?.[0];
  const contests = rating?.status === "OK" ? (rating.result as CodeforcesContest[]) : [];

  return normalizeCodeforces(handle, user, contests);
}

async function fetchJson(url: string) {
  const response = await fetch(url, {
    // One fetch an hour, shared by every visitor (CLAUDE.md section 11).
    next: { revalidate: 3600 },
    headers: { accept: "application/json" },
  });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return (await response.json()) as { status?: string; comment?: string; result?: unknown };
}
