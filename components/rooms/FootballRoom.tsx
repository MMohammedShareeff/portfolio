"use client";

import { PitchLines } from "@/components/chalk/PitchLines";
import type { Room } from "@/content/rooms";

/**
 * The Football room's twist (T-063, CLAUDE.md section 7): a chalk pitch with a formation board,
 * and the owner's own numbers beside it in a stats-app shape.
 *
 * **Nothing here is a club, a crest or a player** (decision D12). The dots carry positions, the
 * runs are the movements this shape is built around, and the pitch is drawn with the same chalk
 * vocabulary as the rest of the site.
 *
 * Positions and runs are percentages from content, over an aspect-ratio box, so the board scales
 * from 390px to a wide drawer with no pixel values and nothing hardcoded in here. The runs are
 * drawn in one SVG with `preserveAspectRatio="none"`: that stretches the geometry to the box, which
 * is exactly what percentage coordinates want, and `vectorEffect="non-scaling-stroke"` keeps the
 * dashes an even weight while it does. Each run ends in a dot rather than an arrowhead, because an
 * arrowhead would skew with the box.
 *
 * The board is decorative, so it is `aria-hidden`, and the runs are listed in words underneath for
 * anyone who is not looking at it (CLAUDE.md section 13).
 */
export function FootballRoom({ room }: { room: Room }) {
  const football = room.football;
  if (!football || football.players.length === 0) return null;

  return (
    <section className="mt-10">
      <p className="font-chalk text-chalk text-muted">the board</p>
      <h3 className="font-display text-h2 font-bold md:text-h2-lg">
        {football.formation}, drawn out
      </h3>

      <p className="mt-1 max-w-(--container-prose) text-body text-muted">
        {football.players.length} positions
        {football.runs.length > 0
          ? ` and ${football.runs.length} ${football.runs.length === 1 ? "run" : "runs"}: ${football.runs
              .map((run) => run.label.toLowerCase())
              .join(", ")}`
          : ""}
        .
      </p>

      <div
        className={`mt-4 grid gap-5 lg:items-start ${
          football.bars.length > 0 ? "lg:grid-cols-[minmax(0,1fr)_18rem]" : ""
        }`}
      >
        {/* The pitch. A board band, so chalk white is the right stroke here. */}
        <div className="relative aspect-[3/4] overflow-hidden rounded-(--radius-card) bg-board sm:aspect-[4/3]">
          {/* **One pitch, drawn the way the formation is read** (T-158). This used to be two: a
              `PitchLines` gesture with a *vertical* halfway line (a landscape pitch) and, on top of
              it, three CSS borders drawing a *vertical* pitch with the goals at the top and bottom.
              Two pitches at ninety degrees to each other, which is why it read as a muddle rather
              than as a board. The markings now stretch to exactly the box the players are
              positioned in, so the keeper stands in the goal at every width. */}
          <PitchLines
            variant="pitch"
            stretch
            className="absolute inset-0 h-full w-full opacity-70"
          />

          {/* The runs, under the dots so a dot is never cut in half by a line. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            {football.runs.map((run) => (
              <g key={run.label}>
                <line
                  x1={run.from.x}
                  y1={run.from.y}
                  x2={run.to.x}
                  y2={run.to.y}
                  stroke="var(--chalk)"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                <circle cx={run.to.x} cy={run.to.y} r={1} fill="var(--gold)" />
              </g>
            ))}
          </svg>

          <ul className="absolute inset-0">
            {football.players.map((player, index) => (
              <li
                key={`${player.label}-${index}`}
                style={{ left: `${player.x}%`, top: `${player.y}%` }}
                className="absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold bg-navy/70 text-[11px] font-semibold text-on-board"
              >
                {player.label}
              </li>
            ))}
          </ul>
        </div>

        {football.bars.length > 0 ? (
          <div className="rounded-(--radius-card) border border-line bg-surface p-4">
            <h4 className="font-display text-h3 font-semibold">My season, counted</h4>
            <p className="mt-1 text-ui text-muted">Counted by hand, not scraped from anywhere.</p>

            <ul className="mt-4 flex flex-col gap-3">
              {football.bars.map((bar) => {
                const percent = Math.max(0, Math.min(100, Math.round((bar.value / bar.max) * 100)));
                return (
                  <li key={bar.label}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-ui font-semibold">{bar.label}</span>
                      <span className="font-display text-h3 font-semibold tabular-nums">
                        {bar.value}
                      </span>
                    </div>
                    <div
                      role="img"
                      aria-label={`${bar.label}: ${bar.value} of ${bar.max}`}
                      className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-tint"
                    >
                      <span
                        style={{ width: `${percent}%` }}
                        className="block h-full rounded-full bg-gold"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
