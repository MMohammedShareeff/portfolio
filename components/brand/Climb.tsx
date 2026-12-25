/**
 * The owner's real Codeforces ratings, drawn as one line. This is the site's signature, so it is only
 * ever drawn from real contests, and it leaves the page if there are too few of them to be a line.
 */
export function Climb({ ratings, height = 270 }: { ratings: number[]; height?: number }) {
  if (ratings.length < 3) return null;

  const low = Math.min(...ratings);
  const high = Math.max(...ratings);
  const right = 1200;
  const points = ratings.map((rating, index) => ({
    x: Math.round((right * index * 10) / (ratings.length - 1)) / 10,
    y: Math.round(height - 20 - ((rating - low) / Math.max(1, high - low)) * (height - 60)),
  }));
  const line = points.map(({ x, y }, index) => `${index ? "L" : "M"}${x} ${y}`).join("");
  const peak = points[ratings.lastIndexOf(high)];
  const now = points[points.length - 1];

  return (
    <svg
      role="img"
      aria-label={`Codeforces rating over ${ratings.length} contests, from ${ratings[0]} to ${ratings[ratings.length - 1]}, with a peak of ${high}`}
      viewBox={`0 0 1280 ${height}`}
      className="block h-auto w-full overflow-visible"
    >
      <path d={`${line}L1280 ${now.y}L1280 ${height + 2}L0 ${height + 2}Z`} fill="var(--deep)" />
      <path
        d={line}
        pathLength={1}
        className="climb-line draw"
        fill="none"
        stroke="var(--gold)"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {peak !== now ? (
        <circle
          cx={peak.x}
          cy={peak.y}
          className="climb-dot pop"
          style={{ animationDelay: "1.5s" }}
          fill="var(--board)"
          stroke="#fff"
        />
      ) : null}
      <circle
        cx={now.x}
        cy={now.y}
        className="climb-dot pop"
        style={{ animationDelay: "2.1s" }}
        fill="var(--gold)"
        stroke="#fff"
      />
    </svg>
  );
}
