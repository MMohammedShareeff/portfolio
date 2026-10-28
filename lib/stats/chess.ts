import type { RawPlatformStats } from "./types";
import { STATS_REVALIDATE } from "./cache.ts";

/**
 * lichess and chess.com (T-074, CLAUDE.md section 11). Both are public and need no key.
 *
 * The ratings are shown in the **Chess room**, not in chapter 4 (decision D8 and D11): chess is a
 * hobby here, competitive programming is the job.
 *
 * `rating` carries the headline (rapid, which is what the room shows) and `ratings` carries every
 * speed, so the room can show badges without a second call.
 */

type LichessPerf = { rating?: number; games?: number };

export function normalizeLichess(
  handle: string,
  perfs: Record<string, LichessPerf> | undefined,
  now = new Date(),
): RawPlatformStats {
  const pick = (name: string) => perfs?.[name]?.rating;

  const ratings = {
    rapid: pick("rapid"),
    blitz: pick("blitz"),
    bullet: pick("bullet"),
    puzzles: pick("puzzle"),
  };

  if (Object.values(ratings).every((value) => value === undefined)) {
    throw new Error(`lichess: no ratings for ${handle}`);
  }

  return {
    platform: "lichess",
    handle,
    // Rapid is the headline, because it is the one most people play and compare.
    rating: ratings.rapid ?? ratings.blitz ?? ratings.bullet,
    ratings,
    updatedAt: now.toISOString(),
    ok: true,
  };
}

export async function fetchLichess(handle: string): Promise<RawPlatformStats> {
  const response = await fetch(`https://lichess.org/api/user/${encodeURIComponent(handle)}`, {
    headers: { accept: "application/json" },
    next: { revalidate: STATS_REVALIDATE },
  });
  if (!response.ok) throw new Error(`lichess answered ${response.status}`);

  const body = (await response.json()) as {
    perfs?: Record<string, LichessPerf>;
    closed?: boolean;
  };
  if (body.closed) throw new Error(`lichess: ${handle} is closed`);

  return normalizeLichess(handle, body.perfs);
}

type ChessComEntry = { last?: { rating?: number } };

export function normalizeChessCom(
  handle: string,
  stats: Record<string, ChessComEntry | undefined> | undefined,
  now = new Date(),
): RawPlatformStats {
  const pick = (key: string) => stats?.[key]?.last?.rating;

  const ratings = {
    rapid: pick("chess_rapid"),
    blitz: pick("chess_blitz"),
    bullet: pick("chess_bullet"),
    puzzles: undefined,
  };

  if (Object.values(ratings).every((value) => value === undefined)) {
    throw new Error(`chess.com: no ratings for ${handle}`);
  }

  return {
    platform: "chesscom",
    handle,
    rating: ratings.rapid ?? ratings.blitz ?? ratings.bullet,
    ratings,
    updatedAt: now.toISOString(),
    ok: true,
  };
}

export async function fetchChessCom(handle: string): Promise<RawPlatformStats> {
  const response = await fetch(
    // Lowercase: chess.com's API rejects `MmoshareefM` and answers with the lowercase URL it
    // wanted instead.
    `https://api.chess.com/pub/player/${encodeURIComponent(handle.toLowerCase())}/stats`,
    {
      headers: {
        accept: "application/json",
        // **Required in practice.** Without a User-Agent, Cloudflare answers the request with an
        // interstitial HTML page and a 200, so `response.ok` is true and parsing it throws. chess.com
        // asks for a descriptive one, and this says who is calling.
        "user-agent":
          "mohammedshareef.vercel.app portfolio (contact: github.com/MMohammedShareeff)",
      },
      next: { revalidate: STATS_REVALIDATE },
    },
  );
  if (!response.ok) throw new Error(`chess.com answered ${response.status}`);

  return normalizeChessCom(handle, (await response.json()) as Record<string, ChessComEntry>);
}
