/**
 * Puts the site's base path in front of a file from /public.
 *
 * On GitHub Pages the site usually lives at /portfolio/, not at the root of the domain. Next adds
 * that prefix to its own chunks, but not to a plain string like "/cv/file.pdf" or to the `src` of an
 * unoptimised image, so every file from content goes through here. Locally the prefix is empty.
 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (basePath && (path === basePath || path.startsWith(`${basePath}/`))) return path;
  return `${basePath}${path}`;
}
