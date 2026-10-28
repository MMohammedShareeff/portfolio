import { moments } from "./moments";
import { platforms, type PlatformId } from "./platforms";
import { projects } from "./projects";

/**
 * The 2x2 grid in chapter 1 (CLAUDE.md section 6).
 *
 * Every number is derived from content that already exists, so the tiles can never drift out of
 * step with the projects, moments or platform handles listed elsewhere.
 *
 * Two of the four come from a platform rather than from the content, and `live` says which figure
 * replaces them once the stats proxy answers (T-076). Without it the same two numbers appeared
 * twice on one page with different values: the static fallback here, the fetched one in chapter 4.
 * The descriptor lives with the derivation rather than in the component, so there is still exactly
 * one place that decides where a tile's number comes from.
 */
export type HeadlineStat = {
  id: string;
  value: string;
  label: string;
  live?: { platform: PlatformId; read: "rating" | "solved" };
};

const awards = moments.filter(
  (moment) => moment.type === "Award" || moment.type === "Competition",
).length;

export const headlineStats: HeadlineStat[] = [
  { id: "projects", value: `${projects.length}`, label: "Projects shipped" },
  {
    id: "solved",
    value: `${platforms.leetcode.fallback.solved?.total ?? 0}`,
    label: "Problems solved",
    live: { platform: "leetcode", read: "solved" },
  },
  {
    id: "rating",
    value: `${platforms.codeforces.fallback.rating ?? 0}`,
    label: "Contest rating",
    live: { platform: "codeforces", read: "rating" },
  },
  { id: "awards", value: `${awards}`, label: "Awards and competitions" },
];
