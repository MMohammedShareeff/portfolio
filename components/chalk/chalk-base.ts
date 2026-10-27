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

export type ChalkProps = {
  /** Width in pixels. Height follows the shape's own aspect ratio. */
  size?: number;
  /** Degrees. */
  rotate?: number;
  /** Animate pathLength from 0 to 1 instead of showing the final state. */
  draw?: boolean;
  strokeWidth?: number;
  className?: string;
};
