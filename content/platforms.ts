// The owner's real handles and the real numbers behind them, read from each platform on
// 2026-10-28. CLAUDE.md section 11: the fallbacks exist to have something true to show when a
// fetch fails, so they are last-known values, never invented ones.
//
// The live values come from /api/stats/{platform}; these are only what the page shows before the
// first response lands, or if a platform is unreachable, and the card says which it is showing.

import type { PlatformStats } from "@/lib/stats/types";

export type PlatformId = "codeforces" | "leetcode" | "lichess" | "chesscom" | "github";

export type PlatformConfig = {
  id: PlatformId;
  label: string;
  handle: string;
  profileUrl: string;
  /** Used when the API call fails and nothing is cached (CLAUDE.md section 11). */
  fallback: PlatformStats;
};

function staticStats(
  platform: string,
  handle: string,
  data: Partial<PlatformStats>,
): PlatformStats {
  return {
    platform,
    handle,
    // The day these numbers were read off each platform.
    updatedAt: "2026-10-28T00:00:00.000Z",
    ok: false,
    // Step 3 of the chain, and the card says so: a stand-in number never wears a timestamp as if
    // it had been fetched (T-075, CLAUDE.md section 11).
    source: "static",
    ...data,
  };
}

/**
 * The eight most recent rated contests, exactly as Codeforces reported them. The live call returns
 * all 90; this is what the chart and the table fall back to. `delta` is derived from the old and
 * new ratings the same way the adapter derives it, and each row carries the same `platform` and
 * `url` a live row would, so the offline table links to the real contest too (T-140).
 */
const contestHistory: NonNullable<PlatformStats["history"]> = [
  {
    date: "2026-04-21",
    contest: "Educational Codeforces Round 189 (Rated for Div. 2)",
    rank: 5253,
    rating: 1436,
    delta: -60,
    platform: "codeforces",
    solved: 3,
    url: "https://codeforces.com/contest/2225",
  },
  {
    date: "2026-05-30",
    contest: "Codeforces Round 1101 (Div. 2)",
    rank: 6839,
    rating: 1385,
    delta: -51,
    platform: "codeforces",
    solved: 2,
    url: "https://codeforces.com/contest/2232",
  },
  {
    date: "2026-06-12",
    contest: "Codeforces Round 1103 (Div. 3)",
    rank: 1908,
    rating: 1426,
    delta: 41,
    platform: "codeforces",
    solved: 5,
    url: "https://codeforces.com/contest/2236",
  },
  {
    date: "2026-07-06",
    contest: "Educational Codeforces Round 192 (Rated for Div. 2)",
    rank: 6319,
    rating: 1372,
    delta: -54,
    platform: "codeforces",
    solved: 2,
    url: "https://codeforces.com/contest/2242",
  },
  {
    date: "2026-07-14",
    contest: "Codeforces Round 1109 (Div. 3)",
    rank: 2256,
    rating: 1402,
    delta: 30,
    platform: "codeforces",
    solved: 5,
    url: "https://codeforces.com/contest/2244",
  },
  {
    date: "2026-07-16",
    contest: "Spectral::Cup 2026 Round 3 (Codeforces Round 1110, Div. 1 + Div. 2)",
    rank: 5579,
    rating: 1346,
    delta: -56,
    platform: "codeforces",
    solved: 2,
    url: "https://codeforces.com/contest/2245",
  },
  {
    date: "2026-07-18",
    contest: "Codeforces Round 1111 (Div. 2)",
    rank: 6499,
    rating: 1284,
    delta: -62,
    platform: "codeforces",
    solved: 3,
    url: "https://codeforces.com/contest/2247",
  },
  {
    date: "2026-10-14",
    contest: "Educational Codeforces Round 195 (Rated for Div. 2)",
    rank: 1684,
    rating: 1369,
    delta: 85,
    platform: "codeforces",
    solved: 4,
    url: "https://codeforces.com/contest/2276",
  },
];

/** TODO(content): the topics the owner actually enjoys. */
export const favouriteTopics = [
  "Graphs",
  "Dynamic programming",
  "Greedy",
  "Number theory",
  "Data structures",
  "Binary search",
];

export const platforms: Record<PlatformId, PlatformConfig> = {
  codeforces: {
    id: "codeforces",
    label: "Codeforces",
    handle: "mohammad_shareef",
    profileUrl: "https://codeforces.com/profile/mohammad_shareef",
    fallback: staticStats("codeforces", "mohammad_shareef", {
      rating: 1369,
      maxRating: 1606,
      rank: "pupil",
      // Distinct problems with an accepted verdict, counted off the submission list (T-146).
      solved: { total: 988 },
      history: contestHistory,
    }),
  },
  leetcode: {
    id: "leetcode",
    label: "LeetCode",
    handle: "moshareef",
    profileUrl: "https://leetcode.com/u/moshareef",
    fallback: staticStats("leetcode", "moshareef", {
      solved: { total: 10, easy: 6, medium: 4, hard: 0 },
    }),
  },
  /**
   * Not in use: the owner plays on chess.com, and the chess room lists only the platforms it has a
   * real account for (CLAUDE.md section 18). The adapter and this entry stay so that adding a
   * lichess account later is a handle and one entry in `ChessRoom`'s list.
   */
  lichess: {
    id: "lichess",
    label: "lichess",
    handle: "",
    profileUrl: "https://lichess.org",
    fallback: staticStats("lichess", "", {}),
  },
  chesscom: {
    id: "chesscom",
    label: "chess.com",
    handle: "MmoshareefM",
    profileUrl: "https://www.chess.com/member/MmoshareefM",
    fallback: staticStats("chesscom", "MmoshareefM", {
      rating: 415,
      ratings: { rapid: 415, blitz: 347 },
    }),
  },
  github: {
    id: "github",
    label: "GitHub",
    handle: "MMohammedShareeff",
    profileUrl: "https://github.com/MMohammedShareeff",
    fallback: staticStats("github", "MMohammedShareeff", { repos: 14 }),
  },
};

/**
 * Profiles with no API, shown as links (D32).
 *
 * CSES publishes only an HTML page, so there is nothing to fetch and nothing is pretended: the link
 * goes to the profile and the number beside it will be one the owner types in the studio (T-077).
 * This list is in code only until that ticket moves it, with the rest of the links, into content the
 * studio owns.
 */
export const otherProfiles = [
  { id: "cses", label: "CSES", handle: "355003", profileUrl: "https://cses.fi/user/355003" },
];

/**
 * The repository this chapter is about: solutions, not products.
 *
 * It is deliberately separate from the profile's GitHub link, which is the account as a whole and
 * belongs in the contact chapter. This one is the problem-solving work, so it belongs beside the
 * ratings. T-138 moves both into content the studio owns.
 */
export const problemSolvingRepo = {
  label: "Problem-Solving",
  description: "Solutions, notes and templates",
  url: "https://github.com/MMohammedShareeff/Problem-Solving",
};
