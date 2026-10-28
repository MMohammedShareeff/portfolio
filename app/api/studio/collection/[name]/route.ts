import { readFile, writeFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { collectionByName } from "@/lib/studio/schema";
import { validateCollection } from "@/lib/studio/validate";
import { dataFileFor, repoRelative, studioEnabled } from "@/lib/studio/files";

/**
 * Reads and rewrites one content collection (T-122, CLAUDE.md section 19).
 *
 *   GET  /api/studio/collection/moments  ->  { data, file }
 *   PUT  /api/studio/collection/moments  <-  { data }   (the whole collection)
 *
 * Development only. In production both methods answer 404, because Vercel's filesystem is
 * read-only at runtime and a public content editor would need authentication it has no reason to
 * carry. The site itself reads the committed JSON through the modules in /content.
 */

// No route segment config: with `cacheComponents` on, a route handler is uncached unless it opts
// in with "use cache", and `export const dynamic` is rejected outright.

/**
 * Next generates a `RouteContext<"...">` helper for typed routes, but only once it has seen the
 * route, so a standalone `tsc --noEmit` cannot find it. The shape is written out instead.
 */
type Context = { params: Promise<{ name: string }> };

/** The 404 that hides the studio in production. */
function notFound() {
  return new NextResponse("Not found", { status: 404 });
}

export async function GET(_request: Request, { params }: Context) {
  if (!studioEnabled()) return notFound();

  const { name } = await params;
  const collection = collectionByName(name);
  const file = dataFileFor(name);
  if (!collection || !file) return notFound();

  try {
    const data = JSON.parse(await readFile(file, "utf8"));
    return NextResponse.json({ data, file: repoRelative(file) });
  } catch (error) {
    return NextResponse.json(
      {
        error: `${collection.file} could not be read: ${(error as Error).message}`,
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, { params }: Context) {
  if (!studioEnabled()) return notFound();

  const { name } = await params;
  const collection = collectionByName(name);
  const file = dataFileFor(name);
  if (!collection || !file) return notFound();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The request body was not JSON." }, { status: 400 });
  }

  const data = (body as { data?: unknown })?.data;
  if (data === undefined) {
    return NextResponse.json({ error: "The request had no data to save." }, { status: 400 });
  }

  // The same validation the form ran, repeated here on purpose: the form can be bypassed, and a
  // half-valid file on disk is worse than a refused save.
  const errors = validateCollection(collection, data);
  if (errors.length > 0) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  // Two-space indent and a trailing newline, so the diff of a one-field change is one line
  // (CLAUDE.md section 19, point 3).
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`, "utf8");

  return NextResponse.json({ ok: true, file: repoRelative(file) });
}
