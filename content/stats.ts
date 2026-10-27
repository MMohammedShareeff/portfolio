import { moments } from "./moments";
import { platforms } from "./platforms";
import { projects } from "./projects";

/**
 * The 2x2 grid in chapter 1 (CLAUDE.md section 6).
 *
 * Every number is derived from content that already exists, so the tiles can never drift out of
 * step with the projects, moments or platform handles listed elsewhere.
 */
export type HeadlineStat = { id: string; value: string; label: string };

const awards = moments.filter(
  (moment) => moment.type === "Award" || moment.type === "Competition",
).length;

export const headlineStats: HeadlineStat[] = [
  { id: "projects", value: `${projects.length}`, label: "Projects shipped" },
  {
    id: "solved",
    value: `${platforms.leetcode.fallback.solved?.total ?? 0}`,
    label: "Problems solved",
  },
  { id: "rating", value: `${platforms.codeforces.fallback.rating ?? 0}`, label: "Contest rating" },
  { id: "awards", value: `${awards}`, label: "Awards and competitions" },
];
