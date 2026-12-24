/**
 * The opening move: the ball runs once along a chalk route, from the corner to the edge of the photo.
 *
 * CSS only, behind the text, and finished in under two seconds. With reduced motion, or without
 * support for motion paths, the route is simply there and the ball is already home.
 */
const ROUTE = "M-20 412C160 462 400 470 560 440S720 386 836 370";

export function HeroPlay({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
      strokeLinecap="round"
    >
      <path
        d={ROUTE}
        className="hero-route"
        stroke="var(--on-board)"
        strokeOpacity={0.4}
        strokeWidth={2.5}
        strokeDasharray="3 11"
      />
      <circle
        r={8}
        fill="var(--gold)"
        className="hero-ball"
        style={{ offsetPath: `path("${ROUTE}")` }}
      />
    </svg>
  );
}
