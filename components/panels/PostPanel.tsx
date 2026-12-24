"use client";

import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { postDate } from "@/components/ui/PostCard";
import { posts, roomName } from "@/content/posts";
import { rooms } from "@/content/rooms";

/** One post, at its own address: `#post-{slug}`. An unknown one leaves the page alone. */
export default function PostPanel({ slug, onClose }: { slug: string; onClose: () => void }) {
  const post = posts.find((candidate) => candidate.slug === slug);
  if (!post) return null;

  const inRoom = rooms.some((room) => room.id === post.room);

  return (
    <Drawer
      label={roomName(post.room).toLowerCase()}
      title={post.title}
      meta={`${post.tag} · ${postDate(post.date)}`}
      onClose={onClose}
      footer={
        <a
          href={inRoom ? `#room-${post.room}` : "#posts-all"}
          className="inline-flex items-center gap-1.5 text-ui font-semibold hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          {inRoom ? `Back to ${roomName(post.room)}` : "All posts"}
        </a>
      }
    >
      <article>
        {post.cover ? (
          <Image
            src={post.cover}
            alt=""
            width={1200}
            height={700}
            className="mb-6 aspect-[12/7] w-full rounded-(--radius-card) border border-line bg-tint object-cover"
          />
        ) : null}
        <p className="max-w-(--container-prose) text-body text-muted md:text-body-lg">
          {post.excerpt}
        </p>
        <div className="mt-4 flex max-w-(--container-prose) flex-col gap-4">
          {post.body.map((paragraph, index) => (
            <p key={index} className="text-body md:text-body-lg">
              {paragraph}
            </p>
          ))}
        </div>
      </article>
    </Drawer>
  );
}
