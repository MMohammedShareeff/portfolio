/**
 * How long each platform's answer is kept before anyone asks it again (CLAUDE.md section 11).
 *
 * **Near-live, but priced per call** (T-151). The owner asked for the numbers to refresh "as quick
 * as possible such that to not be costly", suggesting two minutes. That is the right target for the
 * small calls and the wrong one for the big call, so the cadence is **per request, not per site**:
 *
 *   - **Codeforces, 2 minutes.** `user.info` and `user.rating` are a few kilobytes each and the API
 *     allows a request every two seconds. A rating changes the moment a round is rated, so this is
 *     the one worth checking often.
 *   - **chess.com, 5 minutes.** Same size, but a rating moves when a game ends, not on a schedule.
 *   - **LeetCode, 10 minutes.** The endpoint is **unofficial** (section 11), so being a quiet
 *     neighbour matters more than minutes: a solved count moves a few times a week.
 *   - **GitHub, 15 minutes.** The contribution calendar is a GraphQL query against a token with an
 *     hourly budget, and a contribution graph does not change inside a quarter of an hour.
 *   - **The Codeforces submission list, once a day.** It is about a megabyte for 2,000 submissions
 *     and it is only there for the solved counts (T-146), which move by one or two a day. Fetching
 *     that every two minutes would be 700 megabytes a day to watch a number change twice.
 *
 * **`STATS_STALE` is why none of this is fragile.** The edge may keep serving the last answer for a
 * week while it refreshes behind the request, so a platform being down at the moment a TTL expires
 * costs nobody a blank card.
 *
 * Kept in its own file with no imports so the adapters can share it and `pnpm test` can still load
 * them directly (section 16: Node cannot resolve the `@/` alias).
 */
export const STATS_TTL = {
  codeforces: 120,
  chesscom: 300,
  lichess: 300,
  leetcode: 600,
  github: 900,
} as const;

/** The one call whose size, not whose freshness, decides its cadence. */
export const STATS_SUBMISSIONS_TTL = 86_400;

/** How long the edge may serve a stale answer while it refreshes: a week. */
export const STATS_STALE = 604_800;

/** The fallback for anything not named above. */
export const STATS_DEFAULT_TTL = 600;
