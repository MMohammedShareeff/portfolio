"use client";

import type { ComponentType } from "react";
import { ArrowRight } from "lucide-react";
import { RoomIcon } from "@/components/icons/RoomIcon";
import { Drawer } from "@/components/ui/Drawer";
import { PostList } from "@/components/ui/PostList";
import { FootballRoom } from "@/components/rooms/FootballRoom";
import { ChessRoom } from "@/components/rooms/ChessRoom";
import { PuzzlesRoom } from "@/components/rooms/PuzzlesRoom";
import { DesignRoom } from "@/components/rooms/DesignRoom";
import { rooms, type Room } from "@/content/rooms";
import { postsByRoom } from "@/content/posts";

/**
 * A hobby room: the shared layout, plus whichever extras the room has (a formation, chess ratings,
 * puzzle times, a design gallery). Each extra draws itself only when its part of the room is filled
 * in, so a room added in the editor works with no code change.
 *
 * A post opens in its own panel at `#post-{slug}`, with a way back here.
 */
const twists: ComponentType<{ room: Room }>[] = [FootballRoom, ChessRoom, PuzzlesRoom, DesignRoom];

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
  const room = rooms.find((candidate) => candidate.id === id);
  if (!room) return null;

  const otherRooms = rooms.filter((candidate) => candidate.id !== room.id);

  return (
    <Drawer
      label="beyond the code"
      title={room.title}
      meta={room.oneLiner}
      onClose={onClose}
      size={room.design ? "wide" : "default"}
    >
      {/* The hero: a board band, which is where chalk white belongs.
              **No pitch markings** (T-161). They were drawn here for *every* room, so the design
              and multimedia room opened on a football pitch, which is the same meaningless-gesture
              problem section 7 already rules on: representative of its own section, or absent.
              Each room has its own twist below this — the formation, the checkers, the sudoku grid,
              the gallery — so the hero needs no decoration of its own. */}
      <div className="relative overflow-hidden rounded-(--radius-card) bg-board p-5 text-on-board md:p-6">
        <div className="relative flex items-start gap-4">
          <span className="shrink-0 rounded-xl bg-on-board/10 p-3">
            <RoomIcon name={room.icon} className="h-6 w-6" />
          </span>
          <div>
            {room.keyStat ? (
              <p className="font-chalk text-chalk text-gold md:text-chalk-lg">
                {room.keyStat.value}
                <span className="ml-2 text-ui font-semibold text-on-board/70">
                  {room.keyStat.label}
                </span>
              </p>
            ) : null}
            <p className="mt-2 max-w-(--container-prose) text-body text-on-board/90 md:text-body-lg">
              {room.intro}
            </p>
          </div>
        </div>
      </div>

      {twists.map((Twist, index) => (
        <Twist key={index} room={room} />
      ))}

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

        <PostList key={room.id} posts={postsByRoom(room.id)} name={room.id} />
      </section>

      {otherRooms.length > 0 ? (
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
      ) : null}
    </Drawer>
  );
}
