/**
 * The sections of the one long page, in order.
 *
 * They live in content/data/sections.json and are edited in the editor (D37): moved, renamed,
 * hidden, or added with the kind "custom". The nav, the page and the chapter numbers all read from
 * here, so they can never drift apart.
 */
import data from "./data/sections.json";
import { asset } from "@/lib/asset";
import { journey } from "./journey";
import { moments } from "./moments";
import { projects } from "./projects";
import { rooms } from "./rooms";
import { skillGroups } from "./skills";

export type ChapterKind =
  | "about"
  | "toolkit"
  | "projects"
  | "cp"
  | "journey"
  | "moments"
  | "training"
  | "contact"
  | "custom";

export type SectionItem = {
  title: string;
  meta?: string;
  text?: string;
  image?: string;
  url?: string;
  urlLabel?: string;
};

type SectionRecord = {
  id: string;
  kind: ChapterKind;
  title: string;
  nav: string;
  label?: string;
  subtitle?: string;
  body?: string[];
  layout?: "cards" | "list" | "gallery";
  items?: SectionItem[];
  board?: boolean;
  hidden?: boolean;
};

export type Chapter = Omit<SectionRecord, "label"> & {
  /** "Chapter 3 · set pieces". The number is where the section stands on the page today. */
  label: string;
};

/** A section fed by a list has nothing to show until that list has something in it. */
const CONTENT: Partial<Record<ChapterKind, readonly unknown[]>> = {
  projects,
  toolkit: skillGroups,
  journey,
  moments,
  training: rooms,
};

export const chapters: Chapter[] = (data as SectionRecord[])
  .filter((section) => !section.hidden && CONTENT[section.kind]?.length !== 0)
  .map(({ label, ...section }, index) => ({
    ...section,
    board: section.kind === "training" || Boolean(section.board),
    items: section.items?.map((item) => ({
      ...item,
      image: item.image ? asset(item.image) : undefined,
    })),
    label: [`Chapter ${index + 1}`, label].filter(Boolean).join(" · "),
  }));

export function chapterByKind(kind: ChapterKind): Chapter | undefined {
  return chapters.find((chapter) => chapter.kind === kind);
}
