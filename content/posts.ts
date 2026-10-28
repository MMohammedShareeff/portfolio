// The posts live in content/data/posts.json and are added through /studio (CLAUDE.md section 19),
// body and all: D29 retired MDX for owner-editable content, so a post is written in the studio.
//
// TODO(content): the data is still placeholder. Replace it in the studio, not here.

import data from "./data/posts.json";
import type { RoomId } from "./rooms";

export type Post = {
  slug: string;
  title: string;
  room: RoomId;
  tag: string;
  date: string;
  /** One line, shown on the card before the post is opened. */
  excerpt: string;
  /** Optional: without one the card shows a chalk board (T-063). */
  cover?: string;
  /** The full read, one entry per paragraph. A field, not an MDX file (D29). */
  body: string[];
};

export const posts: Post[] = data as Post[];

export function postsByRoom(room: RoomId): Post[] {
  return posts.filter((post) => post.room === room).sort((a, b) => b.date.localeCompare(a.date));
}
