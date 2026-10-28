import type { RawPlatformStats } from "./types";
import { STATS_REVALIDATE } from "./cache.ts";

/**
 * GitHub (T-073, CLAUDE.md section 11): the contribution calendar for the heatmap, plus the repo
 * count.
 *
 * The calendar is only available through the **GraphQL** API, which requires a token, so this is
 * the one adapter that needs `GITHUB_TOKEN`. Without one it throws immediately and the route serves
 * the static calendar instead, with the card saying so: a missing variable degrades its feature and
 * never breaks the page (CLAUDE.md section 20).
 *
 * The token needs no scope beyond public data. `read:user` is enough, and nothing here writes.
 */

const QUERY = `query contributions($login: String!) {
  user(login: $login) {
    repositories(privacy: PUBLIC, ownerAffiliations: OWNER) { totalCount }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

type Week = { contributionDays?: { date?: string; contributionCount?: number }[] };

export function normalizeGitHub(
  handle: string,
  weeks: Week[] | undefined,
  repos: number | undefined,
  now = new Date(),
): RawPlatformStats {
  const calendar = (weeks ?? [])
    .flatMap((week) => week.contributionDays ?? [])
    .filter((day): day is { date: string; contributionCount: number } =>
      Boolean(day.date && typeof day.contributionCount === "number"),
    )
    .map((day) => ({ date: day.date, count: day.contributionCount }));

  if (calendar.length === 0) throw new Error(`GitHub: empty calendar for ${handle}`);

  return {
    platform: "github",
    handle,
    repos,
    calendar,
    updatedAt: now.toISOString(),
    ok: true,
  };
}

export async function fetchGitHub(handle: string): Promise<RawPlatformStats> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GitHub: GITHUB_TOKEN is not set");

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({ query: QUERY, variables: { login: handle } }),
    next: { revalidate: STATS_REVALIDATE },
  });

  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);

  const body = (await response.json()) as {
    data?: {
      user?: {
        repositories?: { totalCount?: number };
        contributionsCollection?: { contributionCalendar?: { weeks?: Week[] } };
      } | null;
    };
    errors?: { message?: string }[];
  };

  if (body.errors?.length) throw new Error(`GitHub: ${body.errors[0]?.message}`);
  if (!body.data?.user) throw new Error(`GitHub: no user named ${handle}`);

  return normalizeGitHub(
    handle,
    body.data.user.contributionsCollection?.contributionCalendar?.weeks,
    body.data.user.repositories?.totalCount,
  );
}
