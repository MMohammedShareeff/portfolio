import type { PlatformStats } from "@/lib/stats/types";

/**
 * Codeforces rating over time, as a plain SVG polyline (CLAUDE.md section 3: no chart library
 * unless one is really needed). The chart is decorative to assistive technology; the text summary
 * underneath carries the same information (CLAUDE.md section 13).
 */
export function RatingChart({ history }: { history: NonNullable<PlatformStats["history"]> }) {
  const width = 320;
  const height = 96;
  const pad = 6;

  const ratings = history.map((point) => point.rating);
  const min = Math.min(...ratings);
  const max = Math.max(...ratings);
  const span = Math.max(1, max - min);

  const points = history.map((point, index) => {
    const x = pad + (index / Math.max(1, history.length - 1)) * (width - pad * 2);
    const y = height - pad - ((point.rating - min) / span) * (height - pad * 2);
    return { x, y, point };
  });

  const line = points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = points[points.length - 1];
  const first = history[0];
  const latest = history[history.length - 1];

  return (
    <figure className="mt-4">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        className="h-24 w-full"
        preserveAspectRatio="none"
      >
        <polyline
          points={line}
          fill="none"
          stroke="var(--gold)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {last ? <circle cx={last.x} cy={last.y} r={4} fill="var(--gold)" /> : null}
      </svg>
      <figcaption className="mt-2 text-ui text-muted">
        Rating from {first.rating} in {first.date.slice(0, 4)} to {latest.rating} in{" "}
        {latest.date.slice(0, 4)}, across {history.length} rated contests. Peak{" "}
        {Math.max(...ratings)}, lowest {min}.
      </figcaption>
    </figure>
  );
}
