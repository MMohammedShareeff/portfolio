"use client";

import { relativeTime } from "@/lib/relativeTime";
import type { PlatformStats } from "@/lib/stats/types";
import { cn } from "@/lib/cn";

/**
 * The freshness marker on every stats card (T-075, CLAUDE.md sections 6 and 11).
 *
 * It says one of four things, and which one is not a judgement call: `source` on the response
 * decides it.
 *
 *   loading  "Checking…"            the fetch is in flight, the numbers below are last deploy's
 *   live     "Live · updated 2h ago" the platform answered
 *   cached   "Last updated 2h ago"   the platform is down and this is the last value we saw
 *   static   "Static sample data"    nothing has ever answered; the number is a stand-in
 *
 * **Only a fetched value gets a timestamp.** The static fallback carries a date too, but it is the
 * date somebody typed it, so showing it would dress a placeholder up as a measurement. That is the
 * whole of CLAUDE.md section 11's "nothing on the site is a made-up number", applied to the label
 * rather than the number.
 *
 * Colours come from the text it sits in (`bg-current`) for the two quiet states, so the same
 * component reads correctly on a white card and on the board-blue chess room.
 */
export function StatsFreshness({
  stats,
  loading = false,
  className,
}: {
  stats: PlatformStats;
  loading?: boolean;
  className?: string;
}) {
  const label = loading
    ? "Checking…"
    : stats.source === "live"
      ? `Live · updated ${relativeTime(stats.updatedAt)}`
      : stats.source === "cached"
        ? `Last updated ${relativeTime(stats.updatedAt)}`
        : "Static sample data";

  const dot =
    !loading && stats.source === "live"
      ? "bg-success motion-safe:animate-pulse"
      : !loading && stats.source === "cached"
        ? "bg-gold"
        : "bg-current opacity-50";

  return (
    <span className={cn("inline-flex items-center gap-1.5 text-ui", className)}>
      <span aria-hidden="true" className={cn("h-2 w-2 shrink-0 rounded-full", dot)} />
      {label}
    </span>
  );
}
