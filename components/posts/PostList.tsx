"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { FilterRow, tally } from "@/components/ui/FilterRow";
import type { Post } from "@/content/posts";
import { useIncrementalList } from "@/lib/useIncrementalList";
import { PostCard } from "./PostCard";

/** Posts with a filter by tag, a few at a time. */
export function PostList({ posts }: { posts: Post[] }) {
  const [tag, setTag] = useState("all");
  const tags = tally(posts.map((post) => post.tag));
  const shown = tag === "all" ? posts : posts.filter((post) => post.tag === tag);
  const { visible, hasMore, loadMore, sentinelRef } = useIncrementalList(shown, {
    step: 9,
    resetKey: tag,
  });

  return (
    <>
      {tags.length > 1 ? (
        <FilterRow label="Filter by tag" options={tags} value={tag} onChange={setTag} />
      ) : null}
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((post) => (
          <li key={post.slug}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
      {hasMore ? (
        <div ref={sentinelRef} className="mt-8 flex justify-center">
          <Button variant="outline" onClick={loadMore}>
            Show more
          </Button>
        </div>
      ) : null}
    </>
  );
}
