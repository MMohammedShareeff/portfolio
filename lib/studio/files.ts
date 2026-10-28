import path from "node:path";
import { collectionByName, uploadFolders, type UploadTarget } from "./schema";

/**
 * Where the studio is allowed to write, and nowhere else (T-121, CLAUDE.md section 19).
 *
 * Server only: it imports `node:path` and is used by the API routes. Everything here resolves a
 * path and then checks the result is still inside the root it belongs to, so a crafted collection
 * name or file name cannot walk out of `/content/data` or the `/public` upload folders.
 */

// Each root is built from literal segments, which matters for more than tidiness: Turbopack's file
// trace analyses these joins, and a path it cannot scope to a folder makes it include the entire
// project (every source file and all of /public) in the server output. Fixed segments keep the
// trace to what is actually needed.
const projectRoot = process.cwd();
const dataRoot = path.join(projectRoot, "content", "data");
const publicRoot = path.join(projectRoot, "public");

/**
 * The studio only exists in development (CLAUDE.md section 19, point 5). Vercel's filesystem is
 * read-only at runtime, so a hosted studio could not save anyway, and a public content editor
 * would need authentication it has no reason to carry.
 */
export function studioEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}

function assertInside(root: string, target: string): string {
  const resolved = path.resolve(target);
  const relative = path.relative(root, resolved);
  if (relative === "" || relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Refusing to touch a path outside the allowed folder.");
  }
  return resolved;
}

/**
 * The JSON file behind a collection, or null when the name is not a known collection.
 *
 * The name is only ever used as a file name inside `content/data`, never joined onto a path from
 * the request, and the collection has to exist in the schema first. `collection.file` is the same
 * path spelled out for display, so the two are checked against each other here.
 */
export function dataFileFor(name: string): string | null {
  const collection = collectionByName(name);
  if (!collection) return null;

  const expected = `content/data/${collection.name}.json`;
  if (collection.file !== expected) {
    throw new Error(
      `${collection.name}: schema says "${collection.file}", but the studio only writes ${expected}.`,
    );
  }

  return assertInside(dataRoot, path.join(dataRoot, `${collection.name}.json`));
}

/** Lower case, hyphens, no dots except the extension: a file name that is safe to serve. */
export function safeFileName(original: string): string {
  const extension = path.extname(original).toLowerCase();
  const stem = path
    .basename(original, path.extname(original))
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${stem || "file"}${extension}`;
}

export type ResolvedUpload = {
  /** Absolute path to write to. */
  absolute: string;
  /** The path to store in the content field, e.g. "/certificates/name.pdf". */
  publicPath: string;
};

/**
 * Resolves where an upload goes. `name` is the file name the browser sent, which is why it is
 * slugified first and then checked against the folder it is supposed to land in.
 */
export function resolveUpload(target: UploadTarget, name: string): ResolvedUpload {
  const folder = uploadFolders[target];
  if (!folder) throw new Error(`Unknown upload target: ${target}`);

  const fileName = safeFileName(name);
  const directory = assertInside(publicRoot, path.join(publicRoot, folder));
  const absolute = assertInside(directory, path.join(directory, fileName));

  return {
    absolute,
    publicPath: `/${folder}/${fileName}`.replace(/\\/g, "/"),
  };
}

/** "content/data/moments.json", for the commit hint the studio shows after a save. */
export function repoRelative(absolute: string): string {
  return path.relative(projectRoot, absolute).replace(/\\/g, "/");
}
