// The owner's real handles and the real numbers behind them, read from each platform on
// 2026-12-25. CLAUDE.md section 11: the fallbacks exist to have something true to show when a
// fetch fails, so they are last-known values, never invented ones.
//
// The current values are fetched before every build (lib/stats/read.ts); these are what the page shows
// when that has not happened, as on a developer's machine, or when a platform never answered.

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
    updatedAt: "2026-12-25T00:00:00.000Z",
    ok: false,
    // Step 3 of the chain, and the card says so: a stand-in number never wears a timestamp as if
    // it had been fetched (T-075, CLAUDE.md section 11).
    source: "static",
    ...data,
  };
}

/** Every rated contest up to 2026-11-06, first to latest. Used until a fetch brings a longer list. */
export const climb = [
  355, 568, 699, 747, 748, 695, 645, 555, 468, 554, 568, 542, 573, 619, 607, 652, 757, 715, 764,
  677, 729, 632, 734, 777, 744, 688, 730, 751, 749, 658, 690, 694, 672, 695, 796, 740, 720, 783,
  710, 717, 756, 768, 792, 779, 681, 750, 930, 950, 1041, 1090, 1115, 1104, 1204, 1191, 1321, 1355,
  1420, 1446, 1477, 1507, 1508, 1508, 1417, 1349, 1467, 1376, 1345, 1344, 1411, 1481, 1606, 1595,
  1543, 1541, 1527, 1505, 1504, 1435, 1424, 1408, 1342, 1496, 1436, 1385, 1426, 1372, 1402, 1346,
  1284, 1369, 1343, 1462,
];

/** The latest rated contests, exactly as Codeforces reported them on 2026-12-25. */
const contestHistory: NonNullable<PlatformStats["history"]> = [
  {
    date: "2026-06-12",
    contest: "Codeforces Round 1103 (Div. 3)",
    rank: 1908,
    rating: 1426,
    delta: 41,
    solved: 5,
    platform: "codeforces",
    url: "https://codeforces.com/contest/2236",
  },
  {
    date: "2026-07-06",
    contest: "Educational Codeforces Round 192 (Rated for Div. 2)",
    rank: 6319,
    rating: 1372,
    delta: -54,
    solved: 2,
    platform: "codeforces",
    url: "https://codeforces.com/contest/2242",
  },
  {
    date: "2026-07-14",
    contest: "Codeforces Round 1109 (Div. 3)",
    rank: 2256,
    rating: 1402,
    delta: 30,
    solved: 5,
    platform: "codeforces",
    url: "https://codeforces.com/contest/2244",
  },
  {
    date: "2026-07-16",
    contest: "Spectral::Cup 2026 Round 3 (Codeforces Round 1110, Div. 1 + Div. 2)",
    rank: 5579,
    rating: 1346,
    delta: -56,
    solved: 2,
    platform: "codeforces",
    url: "https://codeforces.com/contest/2245",
  },
  {
    date: "2026-07-18",
    contest: "Codeforces Round 1111 (Div. 2)",
    rank: 6499,
    rating: 1284,
    delta: -62,
    solved: 3,
    platform: "codeforces",
    url: "https://codeforces.com/contest/2247",
  },
  {
    date: "2026-10-14",
    contest: "Educational Codeforces Round 195 (Rated for Div. 2)",
    rank: 1684,
    rating: 1369,
    delta: 85,
    solved: 4,
    platform: "codeforces",
    url: "https://codeforces.com/contest/2276",
  },
  {
    date: "2026-11-04",
    contest: "Educational Codeforces Round 196 (Rated for Div. 2)",
    rank: 3721,
    rating: 1343,
    delta: -26,
    solved: 3,
    platform: "codeforces",
    url: "https://codeforces.com/contest/2283",
  },
  {
    date: "2026-11-06",
    contest: "Codeforces Round 1132 (Div. 2)",
    rank: 766,
    rating: 1462,
    delta: 119,
    solved: 5,
    platform: "codeforces",
    url: "https://codeforces.com/contest/2284",
  },
];

export const platforms: Record<PlatformId, PlatformConfig> = {
  codeforces: {
    id: "codeforces",
    label: "Codeforces",
    handle: "mohammad_shareef",
    profileUrl: "https://codeforces.com/profile/mohammad_shareef",
    fallback: staticStats("codeforces", "mohammad_shareef", {
      rating: 1462,
      maxRating: 1606,
      rank: "specialist",
      // Distinct problems with an accepted verdict, counted off the submission list (T-146).
      solved: { total: 999 },
      history: contestHistory,
    }),
  },
  leetcode: {
    id: "leetcode",
    label: "LeetCode",
    handle: "moshareef",
    profileUrl: "https://leetcode.com/u/moshareef",
    fallback: staticStats("leetcode", "moshareef", {
      solved: { total: 11, easy: 7, medium: 4, hard: 0 },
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
      rating: 536,
      ratings: { rapid: 536 },
    }),
  },
  github: {
    id: "github",
    label: "GitHub",
    handle: "MMohammedShareeff",
    profileUrl: "https://github.com/MMohammedShareeff",
    fallback: staticStats("github", "MMohammedShareeff", { repos: 15 }),
  },
};

/**
 * **`otherProfiles` moved to the studio** (T-077). CSES and anything else without an API now live
 * in the `stats` collection (`content/stats.ts`), where the owner can add a row, type its figure
 * and remove it again without a commit — which is the test section 19 sets for every list here.
 * This file keeps only the handles that drive a *fetch*, because an adapter is code.
 */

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
