/**
 * "updated 3h ago" (T-075, CLAUDE.md section 6).
 *
 * Short units on purpose: this sits in a card header beside a heading, where "about 3 hours ago"
 * would wrap. Anything older than a month is given as a date instead, because "47d ago" is a
 * number nobody converts in their head.
 *
 * `now` is a parameter so the tests and the callers can pin it; left out, it is the current time,
 * which is why a caller must only render this for a value it fetched in the browser. A relative
 * time rendered on the server and again on hydration would not match.
 */
export function relativeTime(iso: string, now: number = Date.now()): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return "unknown";

  const seconds = Math.round((now - then) / 1000);
  if (seconds < 90) return "just now";

  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  if (days <= 30) return `${days}d ago`;

  return new Date(then).toLocaleDateString(undefined, { month: "short", year: "numeric" });
}
