"use client";

import { Chip } from "@/components/ui/Chip";
import { StatTile } from "@/components/ui/StatTile";
import type { Room } from "@/content/rooms";

/**
 * The Puzzles room's twist (T-064, CLAUDE.md section 7): a sudoku grid behind the times to beat,
 * and the kinds of puzzle the owner actually solves.
 *
 * The grid is one CSS gradient: thin lines every ninth of the square and thicker ones every third,
 * which is what makes it read as sudoku rather than graph paper. Decoration, so `aria-hidden`.
 *
 * The times are content (`PersonalBest`), not a feed, so they are stated as what they are. There is
 * no puzzle API behind this and the room does not pretend otherwise.
 */
export function PuzzlesRoom({ room }: { room: Room }) {
  const puzzles = room.puzzles;
  if (!puzzles || puzzles.kinds.length + puzzles.bests.length === 0) return null;

  return (
    <section className="mt-10">
      <p className="font-chalk text-chalk text-muted">the grid</p>
      <h3 className="font-display text-h2 font-bold md:text-h2-lg">
        {puzzles.bests.length > 0 ? "Times to beat" : "On the grid"}
      </h3>

      {puzzles.bests.length > 0 ? (
        <div className="relative mt-4 overflow-hidden rounded-(--radius-card) border border-line bg-surface p-5 md:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                "linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px), linear-gradient(to right, var(--line) 2px, transparent 2px), linear-gradient(to bottom, var(--line) 2px, transparent 2px)",
              backgroundSize: "2rem 2rem, 2rem 2rem, 6rem 6rem, 6rem 6rem",
            }}
          />

          <ul className="relative grid grid-cols-2 gap-4 sm:grid-cols-4">
            {puzzles.bests.map((best) => (
              <li key={best.label}>
                <StatTile value={best.value} label={best.label} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {puzzles.kinds.length > 0 ? (
        <>
          {" "}
          <h4 className="mt-8 font-display text-h3 font-semibold md:text-h3-lg">What I solve</h4>
          <ul className="mt-3 flex flex-wrap gap-2">
            {puzzles.kinds.map((kind) => (
              <li key={kind}>
                <Chip>{kind}</Chip>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {/* Three interlocking pieces, drawn with the puzzle-piece notch from the chalk vocabulary:
          a tab on one side, a slot on the other. Decorative, and the room reads fine without it. */}
      <div aria-hidden="true" className="mt-6 flex items-center gap-2">
        {[0, 1, 2].map((index) => (
          <svg key={index} viewBox="0 0 48 48" className="h-10 w-10 text-line">
            <path
              d="M6 6h14a4 4 0 0 1 8 0h14v14a4 4 0 0 0 0 8v14H28a4 4 0 0 0-8 0H6V28a4 4 0 0 1 0-8V6Z"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeDasharray={index === 1 ? "6 5" : undefined}
            />
          </svg>
        ))}
      </div>
    </section>
  );
}
