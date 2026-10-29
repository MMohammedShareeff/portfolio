import { chalkStroke, type ChalkProps } from "./chalk-base";

type PitchProps = ChalkProps & {
  /**
   * `markings` is the faint gesture used on the board bands: a halfway line and a centre circle,
   * enough to say "tactics board" behind a heading.
   *
   * `pitch` is a **whole pitch, drawn vertically**, for somewhere football is actually the subject
   * (T-158). The orientation is not a style choice: the formation in the football room is plotted
   * with the keeper at the bottom and the striker at the top, so a pitch with a *vertical* halfway
   * line was a second pitch lying across the first at ninety degrees.
   */
  variant?: "markings" | "pitch";
  /**
   * Fill the parent instead of sizing from `size`. The football room positions its players as
   * percentages of the box, so the markings have to stretch to exactly that box or the keeper
   * stops standing in the goal.
   */
  stretch?: boolean;
};

/**
 * **Why the pitch is straight lines and dots, and has no centre circle when stretched.**
 * `stretch` means `preserveAspectRatio="none"`, so the drawing is squashed to whatever shape its
 * container is — portrait on a phone, landscape on a wide screen. A straight line is still a
 * straight line after that and a 3px spot is still a spot, but a circle becomes a visibly wrong
 * ellipse. So the circle is drawn only at the shape's own proportions, where it cannot distort.
 */
export function PitchLines({
  size = 400,
  rotate = 0,
  draw = false,
  strokeWidth = 1.5,
  className,
  variant = "markings",
  stretch = false,
}: PitchProps) {
  const dash = { ...chalkStroke, strokeWidth, strokeDasharray: "6 10" } as const;
  const classes = `${draw ? "chalk-fade " : ""}${className ?? ""}`;

  if (variant === "markings") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 400 240"
        width={size}
        height={(size * 240) / 400}
        style={{ transform: `rotate(${rotate}deg)` }}
        className={classes}
      >
        <path d="M200 2v236" {...dash} data-draw="" />
        <path
          d="M200 78c24 0 43 19 43 42s-19 42-43 42-42-19-42-42 18-42 42-42"
          {...dash}
          data-draw=""
        />
      </svg>
    );
  }

  const sized = stretch
    ? { preserveAspectRatio: "none" as const }
    : { width: size, height: (size * 400) / 300 };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 400"
      {...sized}
      style={rotate ? { transform: `rotate(${rotate}deg)` } : undefined}
      className={classes}
    >
      {/* The boundary and the halfway line. */}
      <path d="M10 10h280v380H10z" {...dash} data-draw="" />
      <path d="M10 200h280" {...dash} data-draw="" />

      {/* Penalty areas, then the six-yard boxes inside them, each drawn open at the goal line
          because that edge is already the boundary above. The numbers are the real ratios of a
          105m by 68m pitch scaled into this box: a 40.3m penalty area is 166 of the 280 units
          across and a 16.5m one is 60 of the 380 down, so it reads as a pitch rather than as four
          rectangles that happen to be near the ends. */}
      <path d="M67 10v60h166V10" {...dash} data-draw="" />
      <path d="M67 390v-60h166v60" {...dash} data-draw="" />
      <path d="M112 10v20h76V10" {...dash} data-draw="" />
      <path d="M112 390v-20h76v20" {...dash} data-draw="" />

      {/* Spots survive any stretch; the circle does not, so it appears only at true proportions. */}
      <circle cx={150} cy={200} r={3} fill="var(--chalk)" />
      <circle cx={150} cy={50} r={2.5} fill="var(--chalk)" />
      <circle cx={150} cy={350} r={2.5} fill="var(--chalk)" />
      {stretch ? null : (
        <path d="M150 162a38 38 0 1 0 0 76a38 38 0 1 0 0-76" {...dash} data-draw="" />
      )}
    </svg>
  );
}
