/**
 * A small set piece, drawn for each project that has no cover image.
 *
 * Every card used to carry the same pitch, so three projects looked like one. The play is worked out
 * from the project's own link name: the same project always gets the same play, and two projects
 * practically never share one. On hover the gold route draws itself and the ball follows it.
 */
function numbers(seed: string) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

export function PlayDiagram({ seed, className }: { seed: string; className?: string }) {
  const next = numbers(seed);
  const between = (min: number, max: number) => round(min + next() * (max - min));

  // Four team-mates, left to right, alternating high and low so the route always has a shape.
  const high = next() > 0.5;
  const team = [46, 136, 226, 326].map((x, index) => {
    const top = (index % 2 === 0) === high;
    return { x: x + between(-14, 14), y: top ? between(32, 58) : between(88, 114) };
  });

  // Three markers standing off the route, on the opposite side from the nearest team-mate.
  const markers = [0, 1, 2].map((index) => {
    const a = team[index];
    const b = team[index + 1];
    return { x: round((a.x + b.x) / 2 + between(-10, 10)), y: a.y < b.y ? 112 : 34 };
  });

  const route = team
    .map((point, index) => {
      if (index === 0) return `M${point.x} ${point.y}`;
      const from = team[index - 1];
      const middle = round((from.x + point.x) / 2);
      return `C${middle} ${from.y} ${middle} ${point.y} ${point.x} ${point.y}`;
    })
    .join("");

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 380 150"
      preserveAspectRatio="xMidYMid slice"
      className={`play ${className ?? ""}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g stroke="var(--chalk)" strokeWidth={1.5} strokeDasharray="6 9">
        <path d="M190 -4v160" />
        <circle cx={190} cy={75} r={34} />
        <path d="M384 30h-44v90h44" />
      </g>
      <path
        d={route}
        stroke="var(--on-board)"
        strokeOpacity={0.55}
        strokeWidth={2}
        strokeDasharray="2 8"
      />
      <path
        d={route}
        className="play-route"
        stroke="var(--gold)"
        strokeWidth={2.5}
        pathLength={1}
      />
      {markers.map((point) => (
        <path
          key={`${point.x}-${point.y}`}
          d={`M${point.x - 6} ${point.y - 6}l12 12M${point.x + 6} ${point.y - 6}l-12 12`}
          stroke="var(--on-board)"
          strokeOpacity={0.6}
          strokeWidth={2.5}
        />
      ))}
      {team.map((point) => (
        <circle
          key={point.x}
          cx={point.x}
          cy={point.y}
          r={8}
          fill="var(--board)"
          stroke="var(--on-board)"
          strokeWidth={2.5}
        />
      ))}
      <circle
        r={5}
        fill="var(--gold)"
        className="play-ball"
        style={{ offsetPath: `path("${route}")` }}
      />
    </svg>
  );
}
