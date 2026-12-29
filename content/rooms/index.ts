// The hobby rooms live in content/data/rooms.json and are changed in the editor.
import data from "../data/rooms.json";
import { asset } from "@/lib/asset";
import { withAssets, type Video } from "@/lib/video";

/** A dot on the formation board. `x` and `y` are percentages of the pitch, 0 to 100. */
export type FormationPlayer = {
  /** A position, never a player's name (decision D12). */
  label: string;
  x: number;
  y: number;
};

/** One bar in a room's own numbers: the owner's tallies, never a live feed. */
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

/** A document in the design gallery, such as a presentation. */
export type DesignFile = { title: string; kind?: string; file: string; cover?: string };

/** Pictures, videos and files shown together. */
export type Gallery = { pieces: DesignPiece[]; videos: Video[]; files: DesignFile[] };

/** One thing's pictures, videos and files, with a page of its own. */
export type Album = Gallery & {
  /** The end of its address, made from the title. */
  slug: string;
  title: string;
  text?: string;
  cover?: string;
};

type GalleryRecord = Partial<Gallery> & { photos?: string[] };
type AlbumRecord = GalleryRecord & { title: string; text?: string; cover?: string };

export type Room = {
  id: string;
  title: string;
  icon: "goal" | "crown" | "puzzle" | "palette" | "book" | "music" | "game" | "star";
  oneLiner: string;
  keyStat?: { label: string; value: string };
  intro: string;
  hidden?: boolean;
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
    working?: string;
  };
  /** The Puzzles room's twist: the kinds solved and the times to beat. */
  puzzles?: {
    kinds: string[];
    bests: PersonalBest[];
  };
  /** The Design room's twist: the gallery, which opens in the document viewer. */
  design?: Gallery & { albums: Album[] };
};

type RoomRecord = Omit<Room, "football" | "chess" | "puzzles" | "design"> & {
  football?: Partial<NonNullable<Room["football"]>>;
  chess?: Partial<NonNullable<Room["chess"]>>;
  puzzles?: Partial<NonNullable<Room["puzzles"]>>;
  design?: GalleryRecord & { albums?: AlbumRecord[] };
};

function toGallery({ videos, files, pieces, photos }: GalleryRecord): Gallery {
  return {
    videos: (videos ?? []).map(withAssets),
    files: (files ?? []).map((entry) => ({
      ...entry,
      file: asset(entry.file),
      cover: entry.cover ? asset(entry.cover) : undefined,
    })),
    pieces: [
      ...(pieces ?? []),
      // Pictures added many at a time have no title of their own.
      ...(photos ?? []).map((file) => ({ file, title: "", kind: "" })),
    ].map((piece) => ({ ...piece, file: asset(piece.file) })),
  };
}

function toAlbums(records: AlbumRecord[]): Album[] {
  const taken = new Set<string>();
  return records.map((record, index) => {
    // A title with no Latin letters, such as an Arabic one, is numbered instead.
    const base =
      record.title
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || `album-${index + 1}`;
    let slug = base;
    for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`;
    taken.add(slug);

    const gallery = toGallery(record);
    return {
      ...gallery,
      slug,
      title: record.title,
      text: record.text,
      cover: record.cover ? asset(record.cover) : gallery.pieces[0]?.file,
    };
  });
}

export const rooms: Room[] = (data as RoomRecord[])
  .filter((room) => !room.hidden)
  .map((room) => ({
    ...room,
    football: room.football && {
      formation: room.football.formation ?? "",
      players: room.football.players ?? [],
      runs: room.football.runs ?? [],
      bars: room.football.bars ?? [],
    },
    chess: room.chess && { working: room.chess.working, games: room.chess.games ?? [] },
    puzzles: room.puzzles && {
      kinds: room.puzzles.kinds ?? [],
      bests: room.puzzles.bests ?? [],
    },
    design: room.design && {
      ...toGallery(room.design),
      albums: toAlbums(room.design.albums ?? []),
    },
  }));
