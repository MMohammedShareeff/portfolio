"use client";

import { Drawer } from "@/components/ui/Drawer";
import { PostList } from "@/components/ui/PostList";
import { posts } from "@/content/posts";

/** Every post, whichever room it belongs to: `#posts-all`. */
export default function PostsPanel({ onClose }: { onClose: () => void }) {
  return (
    <Drawer
      label="from the notebook"
      title="All posts"
      meta={`${posts.length} ${posts.length === 1 ? "post" : "posts"}`}
      onClose={onClose}
    >
      <PostList posts={posts} name="all" />
    </Drawer>
  );
}
