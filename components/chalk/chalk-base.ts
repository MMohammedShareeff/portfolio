/**
 * Shared chalk look (CLAUDE.md section 7): dashed stroke in --chalk, round caps, never perfectly
 * straight. Every chalk shape is decorative, so it is also aria-hidden.
 */
export const chalkStroke = {
  stroke: "var(--chalk)",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  fill: "none",
} as const;

/**
 * The stroke for a given background. `--chalk` is white at low opacity, so it only reads on the
 * dark board bands; anything drawn on the page background has to use `--line` or it is invisible
 * (CLAUDE.md section 7, and the bug that produced decision D16).
 */
export function chalkStrokeFor(tone: ChalkTone = "chalk") {
  return { ...chalkStroke, stroke: tone === "line" ? "var(--line)" : "var(--chalk)" };
}

export type ChalkTone = "chalk" | "line";

export type ChalkProps = {
  /** "chalk" for the board bands, "line" for the page background. */
  tone?: ChalkTone;
  /** Width in pixels. Height follows the shape's own aspect ratio. */
  size?: number;
  /** Degrees. */
  rotate?: number;
  /** Animate pathLength from 0 to 1 instead of showing the final state. */
  draw?: boolean;
  strokeWidth?: number;
  className?: string;
};
