// TODO(content): placeholder posts. Real ones become MDX files in content/posts/*.mdx.

import type { RoomId } from "./rooms";

export type Post = {
  slug: string;
  title: string;
  room: RoomId;
  tag: string;
  date: string;
  excerpt: string;
};

export const posts: Post[] = [
  {
    slug: "pressing-traps",
    title: "Reading a pressing trap from the first pass",
    room: "football",
    tag: "Match analysis",
    date: "2026-09-18",
    excerpt: "What the first ten seconds of a restart tell you about the whole plan.",
  },
  {
    slug: "endgame-habits",
    title: "The three endgames worth drilling first",
    room: "chess",
    tag: "Opinion",
    date: "2026-08-02",
    excerpt: "Rook and pawn, opposite bishops, and the one everybody skips.",
  },
  {
    slug: "sudoku-scanning",
    title: "Scanning order beats raw speed",
    room: "puzzles",
    tag: "Stats",
    date: "2026-07-11",
    excerpt: "I timed 200 solves to find out where the minutes actually go.",
  },
];
