"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Chip } from "./Chip";
import { PanelLink } from "./PanelLink";
import type { Post } from "@/content/posts";

export function postDate(date: string): string {
  return new Date(date).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/** A post in a grid. The whole card is a link to `#post-{slug}`, so any post can be shared. */
export function PostCard({ post }: { post: Post }) {
  return (
    <PanelLink
      panel="post"
      hash={`#post-${post.slug}`}
      className="card-lift group flex h-full w-full flex-col overflow-hidden rounded-(--radius-card) border border-line bg-surface text-left text-ink"
    >
      {post.cover ? (
        <Image
          src={post.cover}
          alt=""
          width={800}
          height={450}
          className="h-36 w-full bg-tint object-cover"
        />
      ) : null}
      <span className="flex flex-1 flex-col p-5">
        <span className="flex flex-wrap items-center gap-2">
          <Chip>{post.tag}</Chip>
          <time dateTime={post.date} className="text-ui text-muted">
            {postDate(post.date)}
          </time>
        </span>
        <span className="mt-2 font-display text-h3 font-semibold md:text-h3-lg">{post.title}</span>
        <span className="mt-1 text-body text-muted">{post.excerpt}</span>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-ui font-semibold group-hover:underline">
          Read
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1"
          />
        </span>
      </span>
    </PanelLink>
  );
}
