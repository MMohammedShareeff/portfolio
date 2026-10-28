"use client";

import { Crown } from "lucide-react";
import { platforms } from "@/content/platforms";
import type { Room } from "@/content/rooms";

/**
 * The Chess room's twist (T-064, CLAUDE.md section 7): a checkered corner, rating badges and the
 * games worth keeping.
 *
 * **The ratings live in `content/platforms.ts`, not here**, which is the same place the competitive
 * programming chapter reads from, so a rating is only ever written down once. They are the static
 * fallbacks today and the card says so; T-074 makes them live and D11 puts the chess ratings in
 * this room rather than in chapter 4.
 *
 * The checkerboard is a CSS gradient rather than 64 elements: it is decoration, and decoration
 * should not cost a hundred DOM nodes.
 */
const CHESS_PLATFORMS = ["lichess", "chesscom"] as const;

export function ChessRoom({ room }: { room: Room }) {
  const chess = room.chess;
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

        <ul className="relative mt-4 flex flex-wrap gap-3">
          {CHESS_PLATFORMS.map((id) => {
            const platform = platforms[id];
            return (
              <li
                key={id}
                className="rounded-(--radius-card) border border-on-board/25 bg-navy/40 px-4 py-3"
              >
                <p className="text-ui font-semibold text-on-board/70">{platform.label}</p>
                <p className="mt-0.5 font-display text-h2 font-bold tabular-nums">
                  {platform.fallback.rating ?? "—"}
                </p>
                <a
                  href={platform.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-ui font-semibold text-gold hover:underline"
                >
                  {platform.handle}
                </a>
              </li>
            );
          })}
        </ul>

        {/* The same honesty as chapter 4: a number that is not live does not get a "Live" dot. */}
        <p className="relative mt-3 text-ui text-on-board/70">
          Static sample data until the live chess call lands (T-074).
        </p>

        <p className="relative mt-5 max-w-(--container-prose) text-body text-on-board/90">
          <span className="font-semibold">Working on:</span> {chess.working}
        </p>
      </div>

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
    </section>
  );
}
