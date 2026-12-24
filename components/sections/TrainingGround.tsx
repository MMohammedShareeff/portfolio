import { ArrowRight } from "lucide-react";
import { RoomIcon } from "@/components/icons/RoomIcon";
import { PostCard } from "@/components/ui/PostCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PanelLink } from "@/components/ui/PanelLink";
import { ChalkDart } from "@/components/chalk/ChalkDart";
import type { Chapter } from "@/content/chapters";
import { rooms } from "@/content/rooms";
import { posts, PROBLEM_SOLVING } from "@/content/posts";

const latest = posts.filter((post) => post.room !== PROBLEM_SOLVING).slice(0, 3);

/**
 * T-047. A board band, so this is the one chapter where chalk white actually reads.
 *
 * Cards here are written out rather than using the shared Card, because that one is built for the
 * page background: its surface and border tokens disappear against board blue.
 */
export default function TrainingGround({ chapter }: { chapter: Chapter }) {
  return (
    // **No pitch markings here** (T-154). A football pitch behind a chapter called "Off the pitch"
    // was decoration arguing with its own heading, and this chapter already has a representative
    // drawing behind it: the `ChapterMotif` with the ball, the knight's move and the puzzle notch.
    // One gesture per chapter, and it is the one that means something.
    <div>
      <div className="stagger relative mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
        <SectionHeader
          id="training-heading"
          label={chapter.label}
          title={chapter.title}
          subtitle={chapter.subtitle}
          onBoard
        />

        {/* Room by room, then post by post, as you come to each (T-153). */}
        <ul className="stagger mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rooms.map((room) => {
            return (
              <li key={room.id}>
                <PanelLink
                  panel="room"
                  hash={`#room-${room.id}`}
                  className="card-lift group flex h-full flex-col rounded-(--radius-card) border border-on-board/25 p-5"
                >
                  <span className="w-fit rounded-xl bg-on-board/10 p-2.5">
                    <RoomIcon name={room.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-h3 font-semibold md:text-h3-lg">
                    {room.title}
                  </h3>
                  <p className="mt-2 text-body text-on-board/80">{room.oneLiner}</p>
                  {room.keyStat ? (
                    <p className="mt-4 font-chalk text-chalk text-gold md:text-chalk-lg">
                      {room.keyStat.value}
                      <span className="ml-2 text-ui font-semibold text-on-board/70">
                        {room.keyStat.label}
                      </span>
                    </p>
                  ) : null}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-ui font-semibold group-hover:text-gold">
                    Enter room
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1"
                    />
                    {/* `chalk` rather than `line`: this card is on the board band. */}
                    <ChalkDart
                      tone="chalk"
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    />
                    <span className="sr-only">{room.title}</span>
                  </span>
                </PanelLink>
              </li>
            );
          })}
        </ul>

        {latest.length > 0 ? (
          <div className="stagger mt-12">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-display text-h3 font-semibold md:text-h3-lg">Latest posts</h3>
              <PanelLink
                panel="posts"
                hash="#posts-all"
                className="inline-flex items-center gap-1.5 text-ui font-semibold hover:underline"
              >
                All posts
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </PanelLink>
            </div>
            <ul className="stagger mt-4 grid gap-4 md:grid-cols-3">
              {latest.map((post) => (
                <li key={post.slug}>
                  <PostCard post={post} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
