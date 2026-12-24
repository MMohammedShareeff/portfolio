// The posts live in content/data/posts.json and are written in the editor, body and all.
import data from "./data/posts.json";
import { asset } from "@/lib/asset";
import { rooms } from "./rooms";

/** Not a hobby room: a post with this belongs to the problem solving section. */
export const PROBLEM_SOLVING = "problem-solving";

export type Post = {
  slug: string;
  title: string;
  /** A room's id, or "problem-solving". */
  room: string;
  tag: string;
  date: string;
  /** One line, shown on the card before the post is opened. */
  excerpt: string;
  cover?: string;
  /** The full read, one entry per paragraph. */
  body: string[];
  hidden?: boolean;
};

/** Newest first. */
export const posts: Post[] = (data as Post[])
  .filter((post) => !post.hidden)
  .map((post) => ({ ...post, cover: post.cover ? asset(post.cover) : undefined }))
  .sort((a, b) => b.date.localeCompare(a.date));

export function postsByRoom(room: string): Post[] {
  return posts.filter((post) => post.room === room);
}

export function roomName(id: string): string {
  if (id === PROBLEM_SOLVING) return "Problem solving";
  return rooms.find((room) => room.id === id)?.title ?? "Posts";
}
