/**
 * The freshness label's clock (T-075).
 *
 * `relativeTime` is the one piece of the live-stats wiring that is pure logic rather than markup,
 * and it decides what a card claims about its own numbers, so it is worth pinning. Same runner and
 * same rules as `stats.test.mjs`: Node's own `--test`, relative imports only.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { relativeTime } = await import(`file:///${root}/lib/relativeTime.ts`);

const now = Date.parse("2026-10-28T12:00:00.000Z");
const ago = (ms) => new Date(now - ms).toISOString();

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

test("anything under a minute and a half is just now", () => {
  assert.equal(relativeTime(ago(0), now), "just now");
  assert.equal(relativeTime(ago(80 * SECOND), now), "just now");
});

test("minutes, then hours, then days", () => {
  assert.equal(relativeTime(ago(7 * MINUTE), now), "7m ago");
  assert.equal(relativeTime(ago(47 * MINUTE), now), "47m ago");
  assert.equal(relativeTime(ago(3 * HOUR), now), "3h ago");
  assert.equal(relativeTime(ago(2 * DAY), now), "2d ago");
});

test("an hour-cached response reads as hours, not as minutes", () => {
  // The edge serves one response for an hour (CLAUDE.md section 11), so this is the normal case
  // for a visitor who is not the first one through after a refresh.
  assert.equal(relativeTime(ago(59 * MINUTE), now), "59m ago");
  assert.equal(relativeTime(ago(61 * MINUTE), now), "1h ago");
});

test("older than a month becomes a date, because nobody converts 47d in their head", () => {
  assert.equal(relativeTime(ago(30 * DAY), now), "30d ago");
  assert.match(relativeTime(ago(90 * DAY), now), /2026/);
});

test("an unparseable timestamp says so rather than printing NaN", () => {
  assert.equal(relativeTime("not a date", now), "unknown");
});
