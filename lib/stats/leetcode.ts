import type { RawPlatformStats } from "./types";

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
}`;

type AcSubmission = { difficulty?: string; count?: number };

export function normalizeLeetCode(
  handle: string,
  counts: AcSubmission[] | undefined,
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

  return {
    platform: "leetcode",
    handle,
    solved: { total: easy + medium + hard || total, easy, medium, hard },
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
    next: { revalidate: 3600 },
  });

  if (!response.ok) throw new Error(`LeetCode answered ${response.status}`);

  const body = (await response.json()) as {
    data?: { matchedUser?: { submitStatsGlobal?: { acSubmissionNum?: AcSubmission[] } } | null };
    errors?: { message?: string }[];
  };

  if (body.errors?.length) throw new Error(`LeetCode: ${body.errors[0]?.message}`);
  if (!body.data?.matchedUser) throw new Error(`LeetCode: no user named ${handle}`);

  return normalizeLeetCode(handle, body.data.matchedUser.submitStatsGlobal?.acSubmissionNum);
}
