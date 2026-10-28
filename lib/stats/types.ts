/**
 * Where a `PlatformStats` value came from (T-075).
 *
 * `ok` says "this is live", but it cannot tell the two failure cases apart, and the UI has to:
 * a number this server fetched twenty minutes ago is worth showing with a timestamp, while the
 * static value in `content/platforms.ts` is a stand-in that must say so rather than wear a date it
 * did not earn (CLAUDE.md section 11: nothing on the site is a made-up number).
 */
export type StatsSource = "live" | "cached" | "static";

/** Normalized shape returned by every stats route (CLAUDE.md section 11). */
export type PlatformStats = {
  platform: string;
  handle: string;
  rating?: number;
  maxRating?: number;
  rank?: string;
  solved?: { total: number; easy?: number; medium?: number; hard?: number };
  /**
   * One row per rated contest, oldest first. Two platforms feed the same list, so each row says
   * where it came from and how to open it (T-140).
   */
  history?: {
    date: string;
    rating: number;
    contest?: string;
    rank?: number;
    delta?: number;
    /** Which platform ran it, so one table can merge Codeforces and LeetCode. */
    platform?: string;
    /** The contest's own page, so a row can be opened. */
    url?: string;
    /** Problems solved, where the platform reports it. LeetCode does; Codeforces does not. */
    solved?: number;
    /** How many problems the contest had, to read "3 / 4". */
    total?: number;
  }[];
  /**
   * Chess ratings per speed (T-074). One call gives all of them, so the Chess room shows badges
   * without a second request. `rating` carries the headline, which is rapid.
   */
  ratings?: { rapid?: number; blitz?: number; bullet?: number; puzzles?: number };
  /** GitHub's contribution calendar, one entry per day, for the heatmap (T-073). */
  calendar?: { date: string; count: number }[];
  /** Public repository count (T-073). */
  repos?: number;
  updatedAt: string;
  /**
   * `true` only when this came from the platform just now. `false` means the card shows
   * "last updated …" rather than "Live", whether it came from the in-memory cache or from the
   * static fallback (CLAUDE.md section 11).
   */
  ok: boolean;
  /** Which of the three links in the fallback chain answered (T-075). */
  source: StatsSource;
};

/**
 * What an adapter returns. An adapter only ever speaks for the platform it just called, so it is
 * live by definition and does not carry `source`; the chain in `index.ts` stamps that on, which is
 * the only place that knows which link answered.
 */
export type RawPlatformStats = Omit<PlatformStats, "source">;
