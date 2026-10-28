/**
 * The chapters of the one long page, in order (CLAUDE.md section 6).
 * The nav links and the progress bar both read from here, so they can never drift apart.
 */
export type Chapter = {
  id: string;
  /** Caveat label above the title, e.g. "Chapter 3 · set pieces". */
  label: string;
  /** Sora chapter title. */
  title: string;
  /** Nav wording (CLAUDE.md section 7). */
  navLabel: string;
  /** Progress bar wording (CLAUDE.md section 6). Deliberately different from navLabel so the
      two sticky bars do not read as the same row of links twice. */
  short: string;
  /** Board-blue band rather than page background. */
  board?: boolean;
};

export const chapters: Chapter[] = [
  {
    id: "about",
    label: "Chapter 1 · kick-off",
    title: "Who I am",
    navLabel: "About",
    short: "Who I am",
  },
  {
    id: "toolkit",
    label: "Chapter 2 · the squad",
    title: "My toolkit",
    navLabel: "Skills",
    short: "Toolkit",
  },
  {
    id: "projects",
    label: "Chapter 3 · set pieces",
    title: "Featured projects",
    navLabel: "Projects",
    short: "Projects",
  },
  {
    id: "cp",
    label: "Chapter 4 · match fitness",
    title: "Problem solving and competitive programming",
    navLabel: "Problem solving",
    short: "Problem solving",
  },
  {
    id: "journey",
    label: "Chapter 5 · the route",
    title: "Journey",
    navLabel: "Journey",
    short: "Journey",
  },
  {
    id: "moments",
    label: "Chapter 6 · silverware",
    title: "Certificates, achievements and awards",
    navLabel: "Moments",
    short: "Moments",
  },
  {
    id: "training",
    label: "Chapter 7 · beyond the code",
    // Renamed from "Training ground" at the owner's request (T-145): the chapter is about what
    // they do away from the work, and a training ground is still the workplace.
    title: "Off the pitch",
    navLabel: "Off the pitch",
    short: "Off the pitch",
    board: true,
  },
  {
    id: "contact",
    label: "Chapter 8 · final whistle",
    title: "Let's work together",
    navLabel: "Contact",
    short: "Contact",
  },
];

/** Look a chapter up by id, failing loudly rather than returning undefined. */
export function chapterById(id: string): Chapter {
  const chapter = chapters.find((item) => item.id === id);
  if (!chapter) throw new Error(`Unknown chapter id: ${id}`);
  return chapter;
}
