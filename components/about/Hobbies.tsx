import { RoomTile } from "@/components/rooms/RoomTile";
import { rooms } from "@/content/rooms";
import type { Section } from "@/content/sections";
import { readStats } from "@/lib/stats/read";

/** The hobby cards, on the home page and on About. Each one opens its own page. */
export function Hobbies({ section, title = section.title }: { section: Section; title?: string }) {
  return (
    <section aria-labelledby="hobbies" className="stagger wrap py-22">
      <h2 id="hobbies" className="font-display text-h2 font-bold">
        {title}
      </h2>
      <ul className="stagger mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {rooms.map((room, index) => (
          <li key={room.id}>
            <RoomTile room={room} index={index} chess={readStats("chesscom").rating} />
          </li>
        ))}
      </ul>
    </section>
  );
}
