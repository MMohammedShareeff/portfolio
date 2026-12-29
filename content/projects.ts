// The projects live in content/data/projects.json, case study included, and are changed in the
// editor. Only the title, type, summary and tech are required: a new project can go up with four
// fields and grow its case study later, and the page leaves out whatever is not written yet.
import data from "./data/projects.json";
import { asset } from "@/lib/asset";
import { withAssets, type Video } from "@/lib/video";

/** One step of "The approach", or one of the three "What it does". */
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
  /** The facts beside the title. */
  role?: string;
  timeline?: string;
  team?: string;
  results: { label: string; value: string }[];
  /** "The problem" (kick-off), one entry per paragraph. */
  problem: string[];
  /** "The approach", one card per step. */
  plan: ProjectStep[];
  /** An animated picture above the steps. */
  drawing?: "none" | "daily-tables";
  /** "What it does": the features. */
  plays: ProjectStep[];
  /** "What I learned", one entry per paragraph. */
  learned: string[];
  /** Screenshots, opened full size in the document viewer. */
  gallery: string[];
  videos: Video[];
  hidden?: boolean;
};

type Lists = "results" | "problem" | "plan" | "plays" | "learned" | "gallery" | "videos";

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
    videos: (project.videos ?? []).map(withAssets),
  }));

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
