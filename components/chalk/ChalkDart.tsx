import { chalkStrokeFor, type ChalkTone } from "./chalk-base";

/**
 * The small dashed arrow that appears beside a card's call to action on hover (CLAUDE.md section 9).
 *
 * A separate shape from `ChalkArrow`, which is a client component because it animates its own
 * `pathLength` with Framer Motion. This one never animates itself — the card fades it in — so it
 * stays a plain server-rendered SVG and costs the page nothing. A flourish on every project and
 * room card is not worth pulling an animation library into the bundle (decision D20's reasoning).
 *
 * Decorative, so `aria-hidden`: the link beside it already says where it goes.
 */
export function ChalkDart({
  size = 22,
  tone = "line",
  className,
}: {
  size?: number;
  /** "chalk" on the board bands, "line" on the page background (CLAUDE.md section 7). */
  tone?: ChalkTone;
  className?: string;
}) {
  const stroke = chalkStrokeFor(tone);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 16"
      width={size}
      height={(size * 16) / 24}
      className={className}
    >
      {/* Deliberately uneven, so it reads as drawn by hand rather than plotted. */}
      <path d="M2 11C7 11 13 9 20 5" {...stroke} strokeWidth={2} strokeDasharray="5 4" />
      <path d="M20 5l-5 1M20 5l-1 5" {...stroke} strokeWidth={2} />
    </svg>
  );
}
