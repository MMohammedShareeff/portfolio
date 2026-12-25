import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/content/posts";

export function postDate(date: string): string {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function PostCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/posts/${post.slug}/`}
      className="lift flex h-full flex-col overflow-hidden rounded-(--radius-card) bg-surface"
    >
      {post.cover ? (
        <Image
          src={post.cover}
          alt=""
          width={800}
          height={450}
          className="aspect-video w-full object-cover"
        />
      ) : null}
      <span className="flex flex-1 flex-col p-6 md:p-7">
        <span className="text-ui font-semibold text-link">
          {post.tag}, <time dateTime={post.date}>{postDate(post.date)}</time>
        </span>
        <span className="mt-1.5 font-display text-[1.375rem] leading-tight font-bold">
          {post.title}
        </span>
        <span className="mt-2.5 text-muted">{post.excerpt}</span>
        <span className="mt-auto pt-4 font-bold text-link">
          Read it{" "}
          <span aria-hidden="true" className="arrow">
            →
          </span>
        </span>
      </span>
    </Link>
  );
}
