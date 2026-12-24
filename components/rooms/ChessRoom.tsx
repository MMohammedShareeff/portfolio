"use client";

import { Crown } from "lucide-react";
import { platforms, type PlatformId } from "@/content/platforms";
import type { Room } from "@/content/rooms";
import { StatsFreshness } from "@/components/ui/StatsFreshness";
import { useLiveStats } from "@/lib/useLiveStats";

/**
 * The Chess room's twist (T-064, CLAUDE.md section 7): a checkered corner, rating badges and the
 * games worth keeping.
 *
 * **The ratings live in `content/platforms.ts`, not here**, which is the same place the competitive
 * programming chapter reads from, so a rating is only ever written down once. Those values are the
 * starting point; the page asks for the latest ones as soon as the room opens, and each
 * badge says which it is showing. D11 puts the chess ratings in this room rather than in chapter 4.
 *
 * The fetch runs on mount with no visibility check, unlike chapter 4: the panel is dynamically
 * imported and only mounts when somebody opens the room, so opening it *is* the signal.
 *
 * A live response also carries every speed, not just the rapid headline, so the badge grows a row
 * of blitz, bullet and puzzle ratings when they exist. The static fallbacks have only one number,
 * so nothing appears there until a real handle answers.
 *
 * The checkerboard is a CSS gradient rather than 64 elements: it is decoration, and decoration
 * should not cost a hundred DOM nodes.
 */
/**
 * chess.com only: that is where the owner's account is, and a lichess badge would be an empty one
 * wearing a placeholder handle, which section 11 rules out. The lichess adapter and its config stay
 * in place, so adding it later is one more entry in this list.
 */
const CHESS_PLATFORMS: readonly PlatformId[] = ["chesscom"];

/** The speeds a badge shows under the headline, in the order a chess site lists them. */
const SPEEDS = [
  ["blitz", "Blitz"],
  ["bullet", "Bullet"],
  ["puzzles", "Puzzles"],
] as const;

export function ChessRoom({ room }: { room: Room }) {
  const chess = room.chess;
  const { stats, loading } = useLiveStats(CHESS_PLATFORMS, true);
  if (!chess) return null;

  return (
    <section className="mt-10">
      <p className="font-chalk text-chalk text-muted">the board</p>
      <h3 className="font-display text-h2 font-bold md:text-h2-lg">Where I am, and what I play</h3>

      <div className="relative mt-4 overflow-hidden rounded-(--radius-card) bg-board p-5 text-on-board md:p-6">
        {/* The checkered corner: two 45-degree gradients at 1/8 of the square, which is a chess
            board, drawn by the compositor and nothing else. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 -right-6 h-40 w-40 rotate-12 opacity-25"
          style={{
            backgroundImage:
              "linear-gradient(45deg, var(--on-board) 25%, transparent 25%, transparent 75%, var(--on-board) 75%), linear-gradient(45deg, var(--on-board) 25%, transparent 25%, transparent 75%, var(--on-board) 75%)",
            backgroundSize: "2.5rem 2.5rem",
            backgroundPosition: "0 0, 1.25rem 1.25rem",
          }}
        />

        <div className="relative flex items-center gap-3">
          <Crown aria-hidden="true" className="h-6 w-6 text-gold" />
          <h4 className="font-display text-h3 font-semibold">Ratings</h4>
        </div>

        {/* One announcement for the pair, and it says how the check ended rather than leaving a
            screen reader on "Checking…" forever. */}
        <p role="status" className="sr-only">
          {loading
            ? "Checking the live chess ratings."
            : Object.keys(stats).length > 0
              ? "Chess ratings updated."
              : ""}
        </p>

        <ul className="relative mt-4 flex flex-wrap gap-3">
          {CHESS_PLATFORMS.map((id) => {
            const platform = platforms[id];
            const live = stats[id] ?? platform.fallback;
            const speeds = SPEEDS.filter(([key]) => typeof live.ratings?.[key] === "number");
            return (
              <li
                key={id}
                className="rounded-(--radius-card) border border-on-board/25 bg-navy/40 px-4 py-3"
              >
                <p className="text-ui font-semibold text-on-board/70">{platform.label}</p>
                <p className="mt-0.5 font-display text-h2 font-bold tabular-nums">
                  {live.rating ?? "—"}
                </p>
                {typeof live.ratings?.rapid === "number" ? (
                  <p className="text-ui text-on-board/70">Rapid</p>
                ) : null}
                {speeds.length > 0 ? (
                  <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                    {speeds.map(([key, label]) => (
                      <li key={key} className="text-ui text-on-board/70">
                        {label}{" "}
                        <span className="font-semibold text-on-board tabular-nums">
                          {live.ratings?.[key]}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {/* The same honesty as chapter 4: a number that is not live gets no "Live" dot. */}
                <StatsFreshness stats={live} loading={loading} className="mt-2 text-on-board/70" />
                <a
                  href={platform.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block text-ui font-semibold text-gold hover:underline"
                >
                  {platform.handle}
                </a>
              </li>
            );
          })}
        </ul>

        {chess.working ? (
          <p className="relative mt-5 max-w-(--container-prose) text-body text-on-board/90">
            <span className="font-semibold">Working on:</span> {chess.working}
          </p>
        ) : null}
      </div>

      {chess.games.length > 0 ? (
        <>
          {" "}
          <h4 className="mt-8 font-display text-h3 font-semibold md:text-h3-lg">Games I keep</h4>
          <ul className="mt-3 flex flex-col gap-3">
            {chess.games.map((game) => (
              <li
                key={game.title}
                className="rounded-(--radius-card) border border-line bg-surface p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h5 className="font-display text-h3 font-semibold">{game.title}</h5>
                  <span className="font-chalk text-chalk text-muted">{game.line}</span>
                </div>
                <p className="mt-1.5 max-w-(--container-prose) text-body text-muted">{game.why}</p>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
