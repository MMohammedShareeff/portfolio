/**
 * The parts of the site, from content/data/sections.json (D39).
 *
 * The built-in kinds have fixed homes: projects, cp and about are pages of their own, a short version
 * of the first two and of the journey is on the home page, with the skills and the hobbies, and the
 * About page has all the rest.
 * Their order in the file is their order wherever they appear. "custom" sections say where they go.
 */
import data from "./data/sections.json";
import { asset } from "@/lib/asset";
import { journey } from "./journey";
import { moments } from "./moments";
import { posts } from "./posts";
import { projects } from "./projects";
import { rooms } from "./rooms";
import { skillGroups } from "./skills";

export type SectionKind =
  | "projects"
  | "cp"
  | "about"
  | "journey"
  | "toolkit"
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

export type Section = {
  id: string;
  kind: SectionKind;
  title: string;
  nav: string;
  homeTitle?: string;
  subtitle?: string;
  /** Custom sections only. */
  place?: "home" | "about" | "own";
  body?: string[];
  layout?: "cards" | "list" | "gallery";
  items?: SectionItem[];
  board?: boolean;
  hidden?: boolean;
};

/** A section fed by a list has nothing to show until that list has something in it. */
const CONTENT: Partial<Record<SectionKind, readonly unknown[]>> = {
  projects,
  journey,
  toolkit: skillGroups,
  moments,
  training: rooms,
};

export const sections: Section[] = (data as Section[])
  .filter((section) => !section.hidden && CONTENT[section.kind]?.length !== 0)
  .map((section) => ({
    ...section,
    items: section.items?.map((item) => ({
      ...item,
      image: item.image ? asset(item.image) : undefined,
    })),
  }));

export function sectionOf(kind: SectionKind): Section | undefined {
  return sections.find((section) => section.kind === kind);
}

const onHome = (section: Section) =>
  ["projects", "cp", "journey", "toolkit", "training"].includes(section.kind) ||
  section.place === "home";
const onAbout = (section: Section) =>
  ["journey", "toolkit", "moments", "training"].includes(section.kind) || section.place === "about";

export const homeSections = sections.filter(onHome);
export const aboutSections = sections.filter(onAbout);
export const ownPages = sections.filter((section) => section.place === "own");

const PAGE: Partial<Record<SectionKind, string>> = {
  projects: "/projects/",
  cp: "/problem-solving/",
  about: "/about/",
};

export type MenuLink = { href: string; name: string };

/** What the top bar lists: the pages that exist today, in the order of the file. */
export const menu: MenuLink[] = [
  ...sections.flatMap((section) => {
    const href = section.place === "own" ? `/${section.id}/` : PAGE[section.kind];
    return href ? [{ href, name: section.nav }] : [];
  }),
  ...(posts.length > 0 ? [{ href: "/posts/", name: "Posts" }] : []),
];
