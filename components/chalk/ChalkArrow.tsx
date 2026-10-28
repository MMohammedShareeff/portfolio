import { chalkStrokeFor, type ChalkProps } from "./chalk-base";

/**
 * A curved, dashed play arrow with an arrowhead. The curve is deliberately uneven so it reads as
 * hand-drawn rather than a perfect quadratic.
 *
 * **No Framer Motion** (T-148). This used to be a client component animating `pathLength`, which
 * meant the hero pulled an animation library into the first bundle to render a static SVG: nothing
 * on the page passes `draw`. It is a server component now, and `draw` fades it in with CSS. The
 * route is dashed, so it cannot be *drawn* by the dash trick the solid shapes use — the dashes are
 * already using `stroke-dasharray`.
 */
export function ChalkArrow({
  size = 160,
  rotate = 0,
  draw = false,
  strokeWidth = 2,
  tone = "chalk",
  className,
}: ChalkProps) {
  const stroke = chalkStrokeFor(tone);
  const path = "M4 46C26 18 54 6 84 12c22 4 38 18 50 34";
  const head = "M134 46l1-16M134 46l-15-5";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 144 56"
      width={size}
      height={(size * 56) / 144}
      style={{ transform: `rotate(${rotate}deg)` }}
      className={`${draw ? "chalk-fade" : ""}${className ?? ""}`}
    >
      <path d={path} {...stroke} data-draw="" strokeWidth={strokeWidth} strokeDasharray="7 7" />
      <path
        d={head}
        {...stroke}
        data-draw=""
        strokeWidth={strokeWidth}
        // The head lands after the line it belongs to.
        style={{ animationDelay: "0.25s" }}
      />
    </svg>
  );
}
