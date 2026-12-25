import Link from "next/link";
import { RoomIcon } from "@/components/icons/RoomIcon";
import type { Room } from "@/content/rooms";
import { cn } from "@/lib/cn";

const TONES = [
  "bg-board text-white",
  "bg-navy text-white",
  "bg-gold text-on-gold",
  "bg-line text-ink",
];

/** A hobby on the About page. The chess one shows the owner's rating instead of its line. */
export function RoomTile({ room, index, chess }: { room: Room; index: number; chess?: number }) {
  const line = room.chess && chess ? `${chess} rapid on chess.com` : room.oneLiner;
  return (
    <Link
      href={`/hobbies/${room.id}/`}
      className={cn(
        "lift flex h-full min-h-57 flex-col justify-between gap-8 rounded-(--radius-card) p-7",
        TONES[index % TONES.length],
      )}
    >
      <RoomIcon name={room.icon} className="h-13 w-13" />
      <span>
        <span className="block font-display text-[1.375rem] font-bold">{room.title}</span>
        <span className="mt-1 block text-[1rem] leading-normal">{line}</span>
      </span>
    </Link>
  );
}
