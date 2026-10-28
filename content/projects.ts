// The projects live in content/data/projects.json and are edited through /studio (CLAUDE.md
// section 19). That includes the whole case study: decision D29 retired the per-project MDX file,
// because the studio can write JSON but cannot create a source file, and on Vercel it cannot write
// files at all (D25, D27). The case study is therefore a set of fields, which is also what
// CLAUDE.md section 7 always described: problem, plan, key plays, result, what I learned.
//
// TODO(content): the data is still placeholder. Replace it in the studio, not here.

import data from "./data/projects.json";

/** One step of "The game plan", or one of the three "Key plays". */
export type ProjectStep = {
  title: string;
  detail: string;
};

export type Project = {
  slug: string;
  title: string;
  type: string;
  summary: string;
  stack: string[];
  repoUrl: string;
  demoUrl?: string;
  cover: string;
  /** The scoreboard facts row in the panel header. */
  role: string;
  timeline: string;
  team: string;
  results: { label: string; value: string }[];
  /** "The problem" (kick-off), one entry per paragraph. */
  problem: string[];
  /** "The game plan", drawn as the chalk-arrow flowchart. */
  plan: ProjectStep[];
  /** "Key plays": three features. */
  plays: ProjectStep[];
  /** "What I learned", one entry per paragraph. */
  learned: string[];
  /** Screenshots, opened full size in the document viewer. */
  gallery: string[];
};

export const projects: Project[] = data as Project[];

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
