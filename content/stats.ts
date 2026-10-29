// Numbers from a platform that has no API, typed in the studio (decision D32, T-077).
//
// Not to be confused with the old `content/stats.ts`, which held chapter 1's four headline figures
// and was deleted entirely in T-154. The name is reused because this is what the word now means on
// this site: a stat the owner enters by hand.

import data from "./data/stats.json";

/**
 * A figure nobody can fetch.
 *
 * CSES publishes an HTML profile page and nothing else, so its solved count cannot be read the way
 * Codeforces's or LeetCode's can. **Scraping is not the answer** (D32): it would break silently the
 * first time CSES changed its markup, and a card that lies is worse than a card that admits where
 * its number came from. So the owner types it, the page says it was typed, and section 11's rule —
 * nothing on this site is a made-up number — still holds, because a hand-entered number is not
 * invented, it is sourced differently and labelled as such.
 *
 * The same shape covers AtCoder, CodeChef or anything else the owner would rather type than have an
 * adapter written for.
 */
export type HandStat = {
  id: string;
  /** The platform, e.g. "CSES". */
  label: string;
  /**
   * **Text, not a number**, because a hand-entered figure is not always one: "Top 5%" and "4 / 5"
   * are as valid as "612". **Empty means not filled in yet**, and an empty stat renders no card —
   * which is how this ships without inventing a value (section 11).
   */
  value: string;
  /** What the value counts, e.g. "problems solved". */
  note?: string;
  /** The profile. A stat with no value still contributes its link to the profile pills. */
  url?: string;
  /** Year and month the owner last checked it, shown so the figure's age is never implied. */
  updated?: string;
};

export const handStats: HandStat[] = data as HandStat[];

/** The ones with a figure to show. Anything else is a link, not a stat. */
export const filledStats = (): HandStat[] => handStats.filter((stat) => stat.value.trim() !== "");

/** The ones that are only a link so far: shown as a profile pill, exactly as before T-077. */
export const linkOnlyStats = (): HandStat[] =>
  handStats.filter((stat) => stat.value.trim() === "" && Boolean(stat.url));
