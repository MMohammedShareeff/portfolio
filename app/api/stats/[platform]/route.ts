import { NextResponse } from "next/server";
import { getStats, isPlatformId } from "@/lib/stats";

/**
 * The cached stats proxy (T-070, CLAUDE.md section 11 and D11).
 *
 *   GET /api/stats/codeforces  ->  PlatformStats
 *
 * Every platform goes through here rather than being called from the browser: LeetCode's endpoint
 * is blocked by CORS, GitHub needs a token that must never reach a client, and one shared cache is
 * the difference between 24 upstream requests a day and one per visitor.
 *
 * **Caching is two layers.** Each adapter fetches with `next: { revalidate: 3600 }`, so the data
 * cache holds the upstream response for an hour; the header below lets Vercel's edge serve the same
 * response for an hour and keep serving it, stale, for a day while it refreshes. A hundred visitors
 * in an hour therefore cost one upstream call.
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
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
