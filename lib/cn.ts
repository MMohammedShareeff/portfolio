import clsx, { type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * The project's own type scale and palette, told to tailwind-merge.
 *
 * **Why this is not optional.** `text-*` is two utilities wearing one prefix: a font size and a
 * text colour. tailwind-merge only knows the names Tailwind ships with, so every name from
 * `@theme` in `globals.css` — `text-ui`, `text-on-gold`, `text-h3` — was an unknown
 * `text-…` and they all landed in the same group. The last one won and the other was **deleted**:
 *
 *     cn("bg-gold text-on-gold", "text-ui px-4 py-2")  ->  "bg-gold text-ui px-4 py-2"
 *
 * So every gold button lost its dark text and inherited whatever was around it, which on the board
 * bands is white: a yellow button with white text at 1.6:1. It was invisible in review because each class was individually right.
 */
const FONT_SIZES = ["display", "title", "h2", "h3", "h4", "lead", "body", "ui"];

const TEXT_COLORS = [
  "page",
  "surface",
  "line",
  "board",
  "navy",
  "ink",
  "muted",
  "tint",
  "link",
  "gold",
  "on-gold",
  "on-board",
  "band-ink",
  "band-strong",
  "success",
  "danger",
];

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: FONT_SIZES }],
      "text-color": [{ text: TEXT_COLORS }],
    },
  },
});

/** Merge conditional classes, with later Tailwind utilities winning over earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
