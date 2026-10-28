// TODO(content): placeholder handles and fallback numbers.
// CLAUDE.md section 18: lichess, chess.com or both is still an open question, as is whether there
// is an AtCoder or CodeChef account to add.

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
    updatedAt: "2026-10-01T00:00:00.000Z",
    ok: false,
    // Step 3 of the chain, and the card says so: a stand-in number never wears a timestamp as if
    // it had been fetched (T-075, CLAUDE.md section 11).
    source: "static",
    ...data,
  };
}

// TODO(content): placeholder contest history, replaced by the live Codeforces call in T-071.
const contestHistory: NonNullable<PlatformStats["history"]> = [
  { date: "2025-02-14", contest: "Div. 3 Round 901", rank: 2140, rating: 1402, delta: 102 },
  { date: "2025-04-05", contest: "Div. 2 Round 914", rank: 3180, rating: 1465, delta: 63 },
  { date: "2025-06-21", contest: "Educational Round 168", rank: 1890, rating: 1544, delta: 79 },
  { date: "2025-08-09", contest: "Div. 2 Round 927", rank: 4210, rating: 1498, delta: -46 },
  { date: "2025-10-18", contest: "Div. 3 Round 935", rank: 980, rating: 1603, delta: 105 },
  { date: "2026-01-24", contest: "Educational Round 177", rank: 1540, rating: 1667, delta: 64 },
  { date: "2026-04-11", contest: "Div. 2 Round 948", rank: 2360, rating: 1712, delta: 45 },
  { date: "2026-07-26", contest: "Div. 2 Round 955", rank: 3010, rating: 1650, delta: -62 },
];

/** TODO(content): placeholder contribution calendar, replaced by the live GitHub call in T-074. */
function buildCalendar(): { date: string; count: number }[] {
  const days: { date: string; count: number }[] = [];
  const end = new Date(Date.UTC(2026, 9, 1));
  // Deterministic, so the server and the client always agree on what to draw.
  for (let i = 364; i >= 0; i--) {
    const day = new Date(end);
    day.setUTCDate(end.getUTCDate() - i);
    const weekday = day.getUTCDay();
    const wave = Math.sin(i / 23) + Math.cos(i / 7);
    const quiet = weekday === 0 || weekday === 6 ? 1.4 : 0;
    const count = Math.max(0, Math.round((wave + 1.6 - quiet) * 2.4));
    days.push({ date: day.toISOString().slice(0, 10), count });
  }
  return days;
}

export const githubCalendar = buildCalendar();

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
    handle: "yourhandle",
    profileUrl: "https://codeforces.com/profile/yourhandle",
    fallback: staticStats("codeforces", "yourhandle", {
      rating: 1650,
      maxRating: 1712,
      rank: "expert",
      history: contestHistory,
    }),
  },
  leetcode: {
    id: "leetcode",
    label: "LeetCode",
    handle: "yourhandle",
    profileUrl: "https://leetcode.com/yourhandle",
    fallback: staticStats("leetcode", "yourhandle", {
      solved: { total: 540, easy: 220, medium: 260, hard: 60 },
    }),
  },
  lichess: {
    id: "lichess",
    label: "lichess",
    handle: "yourhandle",
    profileUrl: "https://lichess.org/@/yourhandle",
    fallback: staticStats("lichess", "yourhandle", { rating: 1780 }),
  },
  chesscom: {
    id: "chesscom",
    label: "chess.com",
    handle: "yourhandle",
    profileUrl: "https://www.chess.com/member/yourhandle",
    fallback: staticStats("chesscom", "yourhandle", { rating: 1720 }),
  },
  github: {
    id: "github",
    label: "GitHub",
    handle: "yourhandle",
    profileUrl: "https://github.com/yourhandle",
    fallback: staticStats("github", "yourhandle", {}),
  },
};
