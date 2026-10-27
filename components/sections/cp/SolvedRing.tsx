import type { PlatformStats } from "@/lib/stats/types";

/**
 * LeetCode solved counts as a single ring split by difficulty (CLAUDE.md section 6).
 *
 * Each band is one circle with a dash array sized to its share and an offset that starts it where
 * the previous one stopped, so the three arcs meet exactly without any trigonometry.
 */
export function SolvedRing({ solved }: { solved: NonNullable<PlatformStats["solved"]> }) {
  const easy = solved.easy ?? 0;
  const medium = solved.medium ?? 0;
  const hard = solved.hard ?? 0;
  const total = Math.max(1, easy + medium + hard);

  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  const bands = [
    { label: "Easy", value: easy, color: "var(--success)" },
    { label: "Medium", value: medium, color: "var(--gold)" },
    { label: "Hard", value: hard, color: "var(--danger)" },
  ];

  let consumed = 0;

  return (
    <figure className="mt-4 flex items-center gap-5">
      <svg aria-hidden="true" viewBox="0 0 110 110" className="h-28 w-28 shrink-0 -rotate-90">
        <circle cx={55} cy={55} r={radius} fill="none" stroke="var(--tint)" strokeWidth={11} />
        {bands.map((band) => {
          const length = (band.value / total) * circumference;
          const offset = -consumed;
          consumed += length;
          return (
            <circle
              key={band.label}
              cx={55}
              cy={55}
              r={radius}
              fill="none"
              stroke={band.color}
              strokeWidth={11}
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={offset}
            />
          );
        })}
      </svg>

      <div>
        <p className="font-display text-h2 font-bold">{solved.total}</p>
        <p className="text-ui text-muted">solved in total</p>
        <ul className="mt-3 space-y-1">
          {bands.map((band) => (
            <li key={band.label} className="flex items-center gap-2 text-ui">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: band.color }}
              />
              <span className="text-muted">{band.label}</span>
              <span className="font-semibold">{band.value}</span>
            </li>
          ))}
        </ul>
      </div>

      <figcaption className="sr-only">
        {solved.total} problems solved on LeetCode: {easy} easy, {medium} medium and {hard} hard.
      </figcaption>
    </figure>
  );
}
