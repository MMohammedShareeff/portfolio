/**
 * GitHub contribution calendar, drawn as a grid of squares (CLAUDE.md section 6).
 *
 * Days are laid out in columns of seven, the way GitHub does it, so each column is one week. The
 * grid is decorative to assistive technology and the caption carries the numbers instead
 * (CLAUDE.md section 13).
 */
export function ContributionHeatmap({ days }: { days: { date: string; count: number }[] }) {
  const cell = 11;
  const gap = 3;
  const weeks = Math.ceil(days.length / 7);
  const width = weeks * (cell + gap);
  const height = 7 * (cell + gap);

  const max = Math.max(1, ...days.map((day) => day.count));
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const best = days.reduce((top, day) => (day.count > top.count ? day : top), days[0]);
  const activeDays = days.filter((day) => day.count > 0).length;

  /** Four steps plus empty, so the busiest weeks stand out without a gradient. */
  function shade(count: number) {
    if (count === 0) return "var(--tint)";
    const step = Math.ceil((count / max) * 4);
    return `color-mix(in srgb, var(--gold) ${step * 25}%, var(--tint))`;
  }

  return (
    <figure className="mt-4">
      <div className="no-scrollbar overflow-x-auto">
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          className="max-w-none"
        >
          {days.map((day, index) => (
            <rect
              key={day.date}
              x={Math.floor(index / 7) * (cell + gap)}
              y={(index % 7) * (cell + gap)}
              width={cell}
              height={cell}
              rx={2.5}
              fill={shade(day.count)}
            />
          ))}
        </svg>
      </div>
      <figcaption className="mt-3 text-ui text-muted">
        {total} contributions over the last year, across {activeDays} active days. Busiest day{" "}
        {best.date} with {best.count}.
      </figcaption>
    </figure>
  );
}
