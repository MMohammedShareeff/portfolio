// The projects live in content/data/projects.json, case study included, and are changed in the
// editor. Only the title, type, summary and tech are required: a new project can go up with four
// fields and grow its case study later, and the page leaves out whatever is not written yet.
import data from "./data/projects.json";
import { asset } from "@/lib/asset";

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
  repoUrl?: string;
  demoUrl?: string;
  cover?: string;
  /** The scoreboard facts row in the panel header. */
  role?: string;
  timeline?: string;
  team?: string;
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
  hidden?: boolean;
};

type Lists = "results" | "problem" | "plan" | "plays" | "learned" | "gallery";

export const projects: Project[] = (data as (Omit<Project, Lists> & Partial<Project>)[])
  .filter((project) => !project.hidden)
  .map((project) => ({
    ...project,
    cover: project.cover ? asset(project.cover) : undefined,
    results: project.results ?? [],
    problem: project.problem ?? [],
    plan: project.plan ?? [],
    plays: project.plays ?? [],
    learned: project.learned ?? [],
    gallery: (project.gallery ?? []).map(asset),
  }));

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
