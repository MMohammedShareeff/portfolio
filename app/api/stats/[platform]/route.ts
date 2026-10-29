import { NextResponse } from "next/server";
import { getStats, isPlatformId } from "@/lib/stats";
import { STATS_DEFAULT_TTL, STATS_STALE, STATS_TTL } from "@/lib/stats/cache";

/**
 * The cached stats proxy (T-070, CLAUDE.md section 11 and D11).
 *
 *   GET /api/stats/codeforces  ->  PlatformStats
 *
 * Every platform goes through here rather than being called from the browser: LeetCode's endpoint
 * is blocked by CORS, GitHub needs a token that must never reach a client, and one shared cache is
 * the difference between 24 upstream requests a day and one per visitor.
 *
 * **Caching is two layers, and the cadence is per platform** (T-151). Each adapter fetches with its
 * own `revalidate` from `lib/stats/cache.ts` — two minutes for a Codeforces rating, a day for the
 * megabyte-sized submission list behind the solved counts — and the header below gives the edge the
 * same window for this platform, with a week of `stale-while-revalidate` behind it. So the numbers
 * are near-live where that is cheap, and every visitor inside one window still costs one call.
 *
 * There is no route segment config here: `nextConfig.cacheComponents` rejects `dynamic` and
 * `revalidate` outright, which is why the caching is expressed on the fetch and the response
 * instead.
 *
 * It always answers 200 with a usable body. The fallback chain in `lib/stats/index.ts` makes sure
 * of that; an unknown platform is the only 404.
 */
type Context = { params: Promise<{ platform: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { platform } = await params;

  if (!isPlatformId(platform)) {
    return NextResponse.json({ error: `Unknown platform “${platform}”.` }, { status: 404 });
  }

  const stats = await getStats(platform);

  return NextResponse.json(stats, {
    headers: {
      // This platform's own window, so a fast-moving rating is not held behind a slow-moving one.
      "cache-control": `public, s-maxage=${STATS_TTL[platform] ?? STATS_DEFAULT_TTL}, stale-while-revalidate=${STATS_STALE}`,
    },
  });
}
