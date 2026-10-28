// TODO(content): placeholder hobby rooms (CLAUDE.md decision D9).

export type RoomId = "football" | "chess" | "puzzles" | "design";

/** A dot on the formation board. `x` and `y` are percentages of the pitch, 0 to 100. */
export type FormationPlayer = {
  /** A position, never a player's name (decision D12). */
  label: string;
  x: number;
  y: number;
};

/**
 * One bar in a room's own numbers. These are the owner's notes from his own watching, not a feed:
 * CLAUDE.md section 11's "nothing is a made-up number" is about anything claiming to be live, and
 * this is content, marked TODO(content) until the real version arrives.
 */
export type RoomBar = {
  label: string;
  value: number;
  max: number;
};

/** A run on the formation board: from one point of the pitch to another, in percentages. */
export type FormationRun = {
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** What the run is, for the board's text description. */
  label: string;
};

/** A game worth keeping, in the chess room. Openings and ideas, never a real player's game. */
export type FavouriteGame = {
  title: string;
  /** The opening or the moment, e.g. "Sicilian, Najdorf". */
  line: string;
  why: string;
};

/** A personal best in the puzzles room. The value is a time or a count, as text. */
export type PersonalBest = {
  label: string;
  value: string;
};

/** One piece in the design room's gallery. */
export type DesignPiece = {
  file: string;
  title: string;
  /** Poster, interface, edit, motion: the shelf it belongs on. */
  kind: string;
};

export type Room = {
  id: RoomId;
  title: string;
  /** Icon name, resolved to a component in the "Off the pitch" section and the room panel. */
  icon: "goal" | "crown" | "puzzle" | "palette";
  oneLiner: string;
  keyStat: { label: string; value: string };
  intro: string;
  /** The one thing worth leading with inside the room (T-063, shared layout). */
  featured?: { title: string; text: string };
  /** The Football room's twist: the formation board and the bars beside it. */
  football?: {
    formation: string;
    players: FormationPlayer[];
    /** The movements the shape is built around. */
    runs: FormationRun[];
    bars: RoomBar[];
  };
  /**
   * The Chess room's twist. The ratings are **not** here: they come from `content/platforms.ts`
   * and go live in T-074, so there is one place a rating is ever written down.
   */
  chess?: {
    games: FavouriteGame[];
    /** What the owner is working on, shown as the room's own note. */
    working: string;
  };
  /** The Puzzles room's twist: the kinds solved and the times to beat. */
  puzzles?: {
    kinds: string[];
    bests: PersonalBest[];
  };
  /** The Design room's twist: the gallery, which opens in the document viewer. */
  design?: {
    pieces: DesignPiece[];
  };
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
    featured: {
      title: "The shape I keep coming back to",
      text: "A back four that defends narrow and attacks wide, one holding midfielder who never leaves the middle, and two wingers who are allowed to be selfish. It is not clever, but it is coachable, and the players always know where the next pass is.",
    },
    // Positions only, never players or clubs (decision D12). x and y are percentages of the pitch,
    // which is why the board scales with no magic numbers in the component.
    football: {
      formation: "4-3-3",
      players: [
        { label: "GK", x: 50, y: 92 },
        { label: "LB", x: 16, y: 72 },
        { label: "CB", x: 38, y: 76 },
        { label: "CB", x: 62, y: 76 },
        { label: "RB", x: 84, y: 72 },
        { label: "CM", x: 50, y: 56 },
        { label: "CM", x: 30, y: 46 },
        { label: "CM", x: 70, y: 46 },
        { label: "LW", x: 16, y: 24 },
        { label: "ST", x: 50, y: 16 },
        { label: "RW", x: 84, y: 24 },
      ],
      runs: [
        { from: { x: 16, y: 24 }, to: { x: 34, y: 10 }, label: "Left winger inside the full-back" },
        {
          from: { x: 84, y: 24 },
          to: { x: 66, y: 10 },
          label: "Right winger inside the full-back",
        },
        {
          from: { x: 30, y: 46 },
          to: { x: 20, y: 60 },
          label: "Left midfielder dropping to receive",
        },
      ],
      bars: [
        { label: "Matches watched with notes", value: 120, max: 150 },
        { label: "Write-ups finished", value: 34, max: 150 },
        { label: "Predictions that aged well", value: 61, max: 150 },
      ],
    },
  },
  {
    id: "chess",
    title: "Chess",
    icon: "crown",
    oneLiner: "Rapid games most evenings, puzzles on the train.",
    keyStat: { label: "Rapid rating", value: "1780" },
    intro: "Openings I trust, endgames I am still learning, and the games I keep coming back to.",
    // TODO(content): the owner's real favourites. Openings and ideas, not other people's games.
    chess: {
      working: "Rook endings, slowly, and resisting the urge to play the move that looks active.",
      games: [
        {
          title: "The one I replay",
          line: "Sicilian, Najdorf",
          why: "Black gives up the centre on purpose and gets it back a move later. The first time it made sense was the first time I understood tempo.",
        },
        {
          title: "My own best game",
          line: "London System, kingside attack",
          why: "Nothing clever, just a plan I had seen enough times to trust. The attack arrived three moves before my opponent noticed it.",
        },
        {
          title: "The ending I lost",
          line: "Rook and pawn, wrong side",
          why: "I knew the position was drawn and still lost it. That game is why rook endings are on the list above.",
        },
      ],
    },
    featured: {
      title: "The opening I trust",
      text: "Nothing fashionable. A setup I understand three moves past the book, which beats a line I have memorised and cannot explain.",
    },
  },
  {
    id: "puzzles",
    title: "Puzzles",
    icon: "puzzle",
    oneLiner: "Sudoku, nonograms and anything with a single clean solution.",
    keyStat: { label: "Best sudoku solve", value: "4:12" },
    intro: "Constraint satisfaction for fun. It is the same muscle as debugging.",
    // TODO(content): the owner's real times.
    puzzles: {
      kinds: ["Sudoku", "Nonograms", "Kakuro", "Killer sudoku", "Cryptics"],
      bests: [
        { label: "Sudoku, classic", value: "4:12" },
        { label: "Sudoku, killer", value: "11:40" },
        { label: "Nonogram, 20x20", value: "18:05" },
        { label: "Longest streak", value: "63 days" },
      ],
    },
    featured: {
      title: "Why the timer helps",
      text: "A clock turns a puzzle into a practice session. Without one I drift; with one I notice exactly where I stall, which is the only part worth training.",
    },
  },
  {
    id: "design",
    title: "Design and multimedia",
    icon: "palette",
    oneLiner: "Posters, interfaces and the occasional video edit.",
    keyStat: { label: "Pieces made", value: "40+" },
    intro: "Where the visual side of my work lives: layout, type, colour and motion.",
    // TODO(content): placeholder pieces, generated rather than designed (see the T-064 notes).
    design: {
      pieces: [
        { file: "/images/design/poster-grid.png", title: "Grid study", kind: "Poster" },
        { file: "/images/design/ui-dashboard.png", title: "Stats dashboard", kind: "Interface" },
        { file: "/images/design/poster-ring.png", title: "Ring poster", kind: "Poster" },
        { file: "/images/design/edit-timeline.png", title: "Match edit", kind: "Motion" },
        { file: "/images/design/poster-diagonal.png", title: "Diagonal type", kind: "Poster" },
        { file: "/images/design/ui-mobile.png", title: "Mobile flow", kind: "Interface" },
      ],
    },
    featured: {
      title: "What I am practising",
      text: "Type and spacing, mostly. Colour is the part people notice and the easiest to fix later; the layout is the part that is either right or quietly wrong.",
    },
  },
];
