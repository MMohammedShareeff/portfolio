/** Normalized shape returned by every stats route (CLAUDE.md section 11). */
export type PlatformStats = {
  platform: string;
  handle: string;
  rating?: number;
  maxRating?: number;
  rank?: string;
  solved?: { total: number; easy?: number; medium?: number; hard?: number };
  history?: { date: string; rating: number; contest?: string; rank?: number; delta?: number }[];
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
};
