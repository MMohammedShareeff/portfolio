"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Palette, Puzzle } from "lucide-react";
import { ChessKnight, FootballBall } from "@/components/icons/brand";
import type { ComponentType } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { FootballRoom } from "@/components/rooms/FootballRoom";
import { ChessRoom } from "@/components/rooms/ChessRoom";
import { PuzzlesRoom } from "@/components/rooms/PuzzlesRoom";
import { DesignRoom } from "@/components/rooms/DesignRoom";
import { rooms, type Room } from "@/content/rooms";
import { postsByRoom, type Post } from "@/content/posts";
import { useIncrementalList } from "@/lib/useIncrementalList";
import { cn } from "@/lib/cn";

/**
 * A hobby room: the shared layout (T-063) plus the twist each room gets (T-063, T-064).
 *
 * The shared layout, in order: a board-blue hero **carrying the key stat**, the intro, the room's
 * own twist, the featured block, the posts grid with its tag filter, and the way out to the other
 * rooms. The key stat lives in the hero rather than in a `StatTile` below it, because one number
 * shown twice on the same screen reads as a mistake.
 * Choosing a post replaces the grid with **the post itself**, read inside the panel, with a way
 * back to the room.
 *
 * Only the twist differs per room, so it is one slot resolved by id rather than four layouts. A
 * room the code has no twist for simply has none, which is what makes T-134's "add a new room in
 * the studio" possible without a broken page.
 *
 * An unknown id renders nothing, so a stale `#room-…` link leaves the page alone.
 */
const icons: Record<Room["icon"], ComponentType<{ className?: string }>> = {
  // The ball and the knight are drawn by hand (CLAUDE.md section 3): lucide's nearest offers were
  // a goalpost and a royal crown, which are not a football and not a chess piece.
  goal: FootballBall,
  crown: ChessKnight,
  puzzle: Puzzle,
  palette: Palette,
};

/** The twist per room. Missing is fine: the room then gets the shared layout alone. */
const twists: Partial<Record<string, ComponentType<{ room: Room }>>> = {
  football: FootballRoom,
  chess: ChessRoom,
  puzzles: PuzzlesRoom,
  design: DesignRoom,
};

export default function RoomPanel({
  id,
  onClose,
  onOpenRoom,
}: {
  id: string;
  onClose: () => void;
  /** Moves to another room without closing the panel. */
  onOpenRoom: (id: string) => void;
}) {
  const [tag, setTag] = useState("all");
  const [reading, setReading] = useState<string | null>(null);

  const room = rooms.find((candidate) => candidate.id === id);
  const roomPosts = useMemo(() => (room ? postsByRoom(room.id) : []), [room]);

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of roomPosts) counts.set(post.tag, (counts.get(post.tag) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [roomPosts]);

  // Computed before the early return, because the paging below is a hook and hooks cannot sit
  // after one.
  const shown = useMemo(
    () => (tag === "all" ? roomPosts : roomPosts.filter((candidate) => candidate.tag === tag)),
    [roomPosts, tag],
  );

  // Six posts, then six more as you reach the end (T-156). `resetKey` is the room and the tag
  // together, so changing either starts from the first page again while scrolling does not.
  const {
    visible: visiblePosts,
    hasMore: hasMorePosts,
    loadMore: loadMorePosts,
    sentinelRef: postsSentinelRef,
    remaining: remainingPosts,
  } = useIncrementalList(shown, { resetKey: `${id}:${tag}` });

  if (!room) return null;

  const Icon = icons[room.icon];
  const Twist = twists[room.id];
  const post = reading ? roomPosts.find((candidate) => candidate.slug === reading) : undefined;
  const otherRooms = rooms.filter((candidate) => candidate.id !== room.id);

  return (
    <Drawer
      label="beyond the code"
      title={post ? post.title : room.title}
      meta={post ? `${post.tag} · ${formatDate(post.date)}` : room.oneLiner}
      onClose={onClose}
      size={room.id === "design" ? "wide" : "default"}
    >
      {/* Reading a post takes over the body, so the panel is one thing at a time rather than a
          page with a modal on top of a modal. */}
      {post ? (
        <article>
          <button
            type="button"
            onClick={() => setReading(null)}
            className="group inline-flex items-center gap-1.5 text-ui font-semibold hover:underline"
          >
            <ArrowLeft
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:-translate-x-1"
            />
            Back to {room.title}
          </button>

          {post.cover ? (
            <Image
              src={post.cover}
              alt=""
              width={1200}
              height={700}
              sizes="(max-width: 768px) 92vw, 640px"
              className="mt-4 aspect-[12/7] w-full rounded-(--radius-card) border border-line bg-tint object-cover"
            />
          ) : null}

          <p className="mt-6 max-w-(--container-prose) text-body text-muted md:text-body-lg">
            {post.excerpt}
          </p>

          <div className="mt-4 flex max-w-(--container-prose) flex-col gap-4">
            {post.body.map((paragraph) => (
              <p key={paragraph} className="text-body md:text-body-lg">
                {paragraph}
              </p>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setReading(null)}
            className="mt-8 inline-flex items-center gap-1.5 text-ui font-semibold hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            All {room.title.toLowerCase()} posts
          </button>
        </article>
      ) : (
        <>
          {/* The hero: a board band, which is where chalk white belongs.
              **No pitch markings** (T-161). They were drawn here for *every* room, so the design
              and multimedia room opened on a football pitch, which is the same meaningless-gesture
              problem section 7 already rules on: representative of its own section, or absent.
              Each room has its own twist below this — the formation, the checkers, the sudoku grid,
              the gallery — so the hero needs no decoration of its own. */}
          <div className="relative overflow-hidden rounded-(--radius-card) bg-board p-5 text-on-board md:p-6">
            <div className="relative flex items-start gap-4">
              <span className="shrink-0 rounded-xl bg-on-board/10 p-3">
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <p className="font-chalk text-chalk text-gold md:text-chalk-lg">
                  {room.keyStat.value}
                  <span className="ml-2 text-ui font-semibold text-on-board/70">
                    {room.keyStat.label}
                  </span>
                </p>
                <p className="mt-2 max-w-(--container-prose) text-body text-on-board/90 md:text-body-lg">
                  {room.intro}
                </p>
              </div>
            </div>
          </div>

          {Twist ? <Twist room={room} /> : null}

          {room.featured ? (
            <section className="mt-10 rounded-(--radius-card) border border-line bg-surface p-5">
              <p className="font-chalk text-chalk text-muted">the one to read</p>
              <h3 className="font-display text-h3 font-semibold md:text-h3-lg">
                {room.featured.title}
              </h3>
              <p className="mt-2 max-w-(--container-prose) text-body md:text-body-lg">
                {room.featured.text}
              </p>
            </section>
          ) : null}

          <section className="mt-10">
            <h3 className="font-display text-h2 font-bold md:text-h2-lg">Posts</h3>

            {tags.length > 1 ? (
              <div
                role="group"
                aria-label="Filter posts by tag"
                className="mt-3 flex flex-wrap gap-2"
              >
                <TagChip active={tag === "all"} onClick={() => setTag("all")}>
                  All
                  <span className="ml-1.5 text-muted">{roomPosts.length}</span>
                </TagChip>
                {tags.map(([name, count]) => (
                  <TagChip key={name} active={tag === name} onClick={() => setTag(name)}>
                    {name}
                    <span className="ml-1.5 text-muted">{count}</span>
                  </TagChip>
                ))}
              </div>
            ) : null}

            {shown.length > 0 ? (
              <>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {visiblePosts.map((candidate) => (
                    <li key={candidate.slug}>
                      <PostCard post={candidate} onOpen={() => setReading(candidate.slug)} />
                    </li>
                  ))}
                </ul>
                {/* Six at a time (T-156). The sentinel loads the next page as you reach the end of
                    this one; the button is what makes that reachable without a scroll, so it is
                    always rendered rather than being a fallback nobody can see. */}
                {hasMorePosts ? (
                  <div ref={postsSentinelRef} className="mt-5 flex justify-center">
                    <Button variant="outline" size="sm" onClick={loadMorePosts}>
                      Load {Math.min(6, remainingPosts)} more
                      <span className="sr-only"> posts in {room.title}</span>
                    </Button>
                  </div>
                ) : null}
              </>
            ) : (
              <p className="mt-4 text-body text-muted">
                {roomPosts.length === 0
                  ? "Nothing written in this room yet."
                  : `No ${tag.toLowerCase()} posts in this room yet.`}
              </p>
            )}
          </section>

          <section className="mt-12">
            <h3 className="font-display text-h3 font-semibold md:text-h3-lg">Other rooms</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {otherRooms.map((other) => (
                <li key={other.id}>
                  <button
                    type="button"
                    onClick={() => onOpenRoom(other.id)}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-ui font-semibold transition-colors hover:border-gold hover:underline"
                  >
                    {other.title}
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform motion-safe:group-hover:translate-x-1"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </Drawer>
  );
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/** A post in the grid. The whole card is the button, so the tap target is the card. */
function PostCard({ post, onOpen }: { post: Post; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="card-lift group flex h-full w-full flex-col overflow-hidden rounded-(--radius-card) border border-line bg-surface text-left"
    >
      {post.cover ? (
        <Image
          src={post.cover}
          alt=""
          width={800}
          height={450}
          sizes="(max-width: 768px) 92vw, 320px"
          className="h-32 w-full bg-tint object-cover"
        />
      ) : (
        // No cover: a quiet board band rather than an empty frame or a stretched placeholder.
        // It used to carry pitch markings, which put a football pitch behind a design post (T-161).
        <span className="relative flex h-32 w-full items-center justify-center overflow-hidden bg-board" />
      )}

      <span className="flex flex-1 flex-col p-4">
        <span className="flex flex-wrap items-center gap-2">
          <Chip>{post.tag}</Chip>
          <time dateTime={post.date} className="text-ui text-muted">
            {formatDate(post.date)}
          </time>
        </span>
        <span className="mt-2 font-display text-h3 font-semibold">{post.title}</span>
        <span className="mt-1 text-body text-muted">{post.excerpt}</span>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-ui font-semibold group-hover:underline">
          Read
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1"
          />
        </span>
      </span>
    </button>
  );
}

function TagChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1 text-ui font-semibold transition-colors",
        active ? "border-gold bg-gold text-on-gold" : "border-line text-ink hover:border-gold",
      )}
    >
      {children}
    </button>
  );
}
