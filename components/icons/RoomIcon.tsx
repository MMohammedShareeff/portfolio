import type { ComponentType } from "react";
import { BookOpen, Gamepad2, Music, Palette, Puzzle, Star } from "lucide-react";
import { ChessKnight, FootballBall } from "./brand";
import type { Room } from "@/content/rooms";

const ICONS: Record<Room["icon"], ComponentType<{ className?: string }>> = {
  // Drawn by hand: lucide's nearest offers are a goalpost and a royal crown.
  goal: FootballBall,
  crown: ChessKnight,
  puzzle: Puzzle,
  palette: Palette,
  book: BookOpen,
  music: Music,
  game: Gamepad2,
  star: Star,
};

export function RoomIcon({ name, className }: { name: Room["icon"]; className?: string }) {
  const Icon = ICONS[name] ?? Star;
  return <Icon className={className} />;
}
