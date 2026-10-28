/**
 * Adapter tests (T-071 to T-074): every normalizer against a saved sample response.
 *
 * `node --test`, which Node ships with, so this costs no dependency. Node also strips the types
 * off the `.ts` adapters, which is why they keep to relative imports and export their normalizers
 * separately from their fetching: the shape-mangling half is testable with no network at all.
 *
 * The fixtures are trimmed real-shaped responses, not full dumps: enough fields to prove the
 * mapping, and small enough to read in a diff.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lib = `file:///${root}/lib/stats`;

const { normalizeCodeforces } = await import(`${lib}/codeforces.ts`);
const { normalizeLeetCode } = await import(`${lib}/leetcode.ts`);
const { normalizeGitHub } = await import(`${lib}/github.ts`);
const { normalizeLichess, normalizeChessCom } = await import(`${lib}/chess.ts`);
// index.ts imports content through the "@/" alias, which Node cannot resolve, so the guard is
// re-declared nowhere: it is imported from the one file that owns it by relative path instead.
const { hasUsableStats } = await import(`${lib}/usable.ts`);

const FIXED = new Date("2026-10-27T12:00:00.000Z");

test("codeforces: rating, rank and a contest history with deltas", () => {
  const user = { handle: "tourist", rating: 1650, maxRating: 1712, rank: "expert" };
  const contests = [
    {
      contestName: "Div. 3 Round 901",
      rank: 2140,
      oldRating: 1300,
      newRating: 1402,
      ratingUpdateTimeSeconds: 1739534400,
    },
    {
      contestName: "Educational Round 177",
      rank: 1540,
      oldRating: 1402,
      newRating: 1667,
      ratingUpdateTimeSeconds: 1769212800,
    },
  ];

  const stats = normalizeCodeforces("tourist", user, contests, FIXED);

  assert.equal(stats.platform, "codeforces");
  assert.equal(stats.ok, true);
  assert.equal(stats.rank, "expert");
  assert.equal(stats.maxRating, 1712);
  // The last contest wins over user.info, which can lag a rollback.
  assert.equal(stats.rating, 1667);
  assert.equal(stats.history.length, 2);
  assert.deepEqual(stats.history[0], {
    date: "2025-02-14",
    rating: 1402,
    contest: "Div. 3 Round 901",
    rank: 2140,
    delta: 102,
  });
  assert.equal(stats.history[1].delta, 265);
});

test("codeforces: an unrated account invents no numbers", () => {
  // "YourHandle" is a real account that has never entered a contest, which is how this was found:
  // the call succeeds and everything is empty. maxRating must not become 0.
  const stats = normalizeCodeforces("newbie", { handle: "newbie" }, [], FIXED);
  assert.equal(stats.rating, undefined);
  assert.equal(stats.maxRating, undefined);
  assert.deepEqual(stats.history, []);
});

test("an empty-but-successful response does not count as usable", () => {
  const empty = normalizeCodeforces("newbie", { handle: "newbie" }, [], FIXED);
  assert.equal(hasUsableStats(empty), false);

  const rated = normalizeCodeforces("tourist", { rating: 1650 }, [], FIXED);
  assert.equal(hasUsableStats(rated), true);

  assert.equal(
    hasUsableStats(normalizeLichess("yourhandle", { blitz: { rating: 1500 } }, FIXED)),
    true,
  );
  assert.equal(
    hasUsableStats({ platform: "x", handle: "x", updatedAt: "", ok: true, solved: { total: 0 } }),
    false,
  );
});

test("leetcode: counts by difficulty, summed rather than trusting All", () => {
  const counts = [
    { difficulty: "All", count: 999 },
    { difficulty: "Easy", count: 220 },
    { difficulty: "Medium", count: 260 },
    { difficulty: "Hard", count: 60 },
  ];

  const stats = normalizeLeetCode("yourhandle", counts, FIXED);

  assert.deepEqual(stats.solved, { total: 540, easy: 220, medium: 260, hard: 60 });
  assert.equal(stats.ok, true);
});

test("leetcode: an empty response throws rather than reporting zero solved", () => {
  // Zero solved and "the call broke" look identical on a card, so they must not be conflated.
  assert.throws(() => normalizeLeetCode("yourhandle", [], FIXED), /no submission counts/);
});

test("lichess: every speed, with rapid as the headline", () => {
  const perfs = {
    rapid: { rating: 1780, games: 420 },
    blitz: { rating: 1702, games: 900 },
    bullet: { rating: 1610, games: 120 },
    puzzle: { rating: 2110, games: 3000 },
    correspondence: { rating: 1500, games: 2 },
  };

  const stats = normalizeLichess("yourhandle", perfs, FIXED);

  assert.equal(stats.rating, 1780);
  assert.deepEqual(stats.ratings, {
    rapid: 1780,
    blitz: 1702,
    bullet: 1610,
    puzzles: 2110,
  });
});

test("lichess: falls back to blitz when there is no rapid rating", () => {
  const stats = normalizeLichess("yourhandle", { blitz: { rating: 1500 } }, FIXED);
  assert.equal(stats.rating, 1500);
});

test("chess.com: reads last.rating out of each mode", () => {
  const body = {
    chess_rapid: { last: { rating: 1720, date: 1769212800 } },
    chess_blitz: { last: { rating: 1655 } },
    tactics: { highest: { rating: 2400 } },
  };

  const stats = normalizeChessCom("yourhandle", body, FIXED);

  assert.equal(stats.platform, "chesscom");
  assert.equal(stats.rating, 1720);
  assert.equal(stats.ratings.blitz, 1655);
  assert.equal(stats.ratings.puzzles, undefined);
});

test("chess.com: an account with no rated games throws", () => {
  assert.throws(() => normalizeChessCom("yourhandle", {}, FIXED), /no ratings/);
});

test("github: flattens the weeks into one day list", () => {
  const weeks = [
    {
      contributionDays: [
        { date: "2026-10-25", contributionCount: 0 },
        { date: "2026-10-26", contributionCount: 7 },
      ],
    },
    { contributionDays: [{ date: "2026-10-27", contributionCount: 3 }] },
  ];

  const stats = normalizeGitHub("yourhandle", weeks, 24, FIXED);

  assert.equal(stats.repos, 24);
  assert.equal(stats.calendar.length, 3);
  assert.deepEqual(stats.calendar[1], { date: "2026-10-26", count: 7 });
  assert.equal(stats.updatedAt, FIXED.toISOString());
});

test("github: an empty calendar throws, so the static one is used instead", () => {
  assert.throws(() => normalizeGitHub("yourhandle", [], 0, FIXED), /empty calendar/);
});
