"use client";

import { useMemo, useState } from "react";
import { Button } from "./Button";
import { PostCard } from "./PostCard";
import type { Post } from "@/content/posts";
import { useIncrementalList } from "@/lib/useIncrementalList";
import { cn } from "@/lib/cn";

/** Posts with a filter by tag, six at a time. */
export function PostList({ posts, name }: { posts: Post[]; name: string }) {
  const [tag, setTag] = useState("all");

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) counts.set(post.tag, (counts.get(post.tag) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [posts]);

  const shown = useMemo(
    () => (tag === "all" ? posts : posts.filter((post) => post.tag === tag)),
    [posts, tag],
  );

  const { visible, hasMore, loadMore, sentinelRef, remaining } = useIncrementalList(shown, {
    resetKey: `${name}:${tag}`,
  });

  if (posts.length === 0) {
    return <p className="mt-4 text-body text-muted">Nothing written here yet.</p>;
  }

  return (
    <>
      {tags.length > 1 ? (
        <div role="group" aria-label="Filter posts by tag" className="mt-3 flex flex-wrap gap-2">
          {[["all", posts.length] as const, ...tags].map(([value, count]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTag(value)}
              aria-pressed={tag === value}
              className={cn(
                "rounded-full border px-3 py-1 text-ui font-semibold transition-colors",
                tag === value
                  ? "border-gold bg-gold text-on-gold"
                  : "border-line text-ink hover:border-gold",
              )}
            >
              {value === "all" ? "All" : value}
              <span className="ml-1.5 opacity-70">{count}</span>
            </button>
          ))}
        </div>
      ) : null}

      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {visible.map((post) => (
          <li key={post.slug}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>

      {hasMore ? (
        <div ref={sentinelRef} className="mt-5 flex justify-center">
          <Button variant="outline" size="sm" onClick={loadMore}>
            Load {Math.min(6, remaining)} more
            <span className="sr-only"> posts</span>
          </Button>
        </div>
      ) : null}
    </>
  );
}
