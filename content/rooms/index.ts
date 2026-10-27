// TODO(content): placeholder hobby rooms (CLAUDE.md decision D9).

export type RoomId = "football" | "chess" | "puzzles" | "design";

export type Room = {
  id: RoomId;
  title: string;
  /** lucide-react icon name, resolved in the Training ground section. */
  icon: "goal" | "crown" | "puzzle" | "palette";
  oneLiner: string;
  keyStat: { label: string; value: string };
  intro: string;
};

export const rooms: Room[] = [
  {
    id: "football",
    title: "Football",
    icon: "goal",
    oneLiner: "I read matches the way I read code: shape first, detail second.",
    keyStat: { label: "Matches analysed", value: "120+" },
    intro:
      "Formations, pressing triggers and the numbers underneath them. No club badges here, just the shapes on the board.",
  },
  {
    id: "chess",
    title: "Chess",
    icon: "crown",
    oneLiner: "Rapid games most evenings, puzzles on the train.",
    keyStat: { label: "Rapid rating", value: "1780" },
    intro: "Openings I trust, endgames I am still learning, and the games I keep coming back to.",
  },
  {
    id: "puzzles",
    title: "Puzzles",
    icon: "puzzle",
    oneLiner: "Sudoku, nonograms and anything with a single clean solution.",
    keyStat: { label: "Best sudoku solve", value: "4:12" },
    intro: "Constraint satisfaction for fun. It is the same muscle as debugging.",
  },
  {
    id: "design",
    title: "Design and multimedia",
    icon: "palette",
    oneLiner: "Posters, interfaces and the occasional video edit.",
    keyStat: { label: "Pieces made", value: "40+" },
    intro: "Where the visual side of my work lives: layout, type, colour and motion.",
  },
];
