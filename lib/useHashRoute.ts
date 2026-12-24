"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * The hash router for overlays (T-033, CLAUDE.md decision D2).
 *
 * Every overlay is addressable, so it can be linked to and so back and forward work:
 *
 *   #project-{slug}  a project case study
 *   #room-{id}       a hobby room
 *   #moments-all     the full moments list
 *   #post-{slug}     one post
 *   #posts-all       every post
 *   #cv              the CV in the document viewer
 *   #cert-{id}       one certificate in the document viewer
 *   #photo-{id}      a moment's photo in the document viewer
 *
 * Note the panel is `#moments-all`, not `#moments` (D22). CLAUDE.md decision D2 gave the panel
 * `#moments`, but section 6 gives the moments *chapter* the id `moments`, so the two collided:
 * the browser would scroll to the chapter and the router would open the panel at the same time.
 *
 * Anything else, including a plain chapter anchor such as #journey, is not an overlay and is
 * reported as null, so normal anchor scrolling is left alone.
 */
export type HashRoute =
  | { kind: "project"; slug: string }
  | { kind: "room"; id: string }
  | { kind: "moments" }
  | { kind: "post"; slug: string }
  | { kind: "posts" }
  | { kind: "cv" }
  | { kind: "certificate"; id: string }
  | { kind: "photo"; id: string };

export function parseHash(hash: string): HashRoute | null {
  const value = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!value) return null;
  if (value === "moments-all") return { kind: "moments" };
  if (value === "posts-all") return { kind: "posts" };
  if (value.startsWith("post-")) return { kind: "post", slug: value.slice("post-".length) };
  if (value === "cv") return { kind: "cv" };
  if (value.startsWith("project-"))
    return { kind: "project", slug: value.slice("project-".length) };
  if (value.startsWith("room-")) return { kind: "room", id: value.slice("room-".length) };
  if (value.startsWith("cert-")) return { kind: "certificate", id: value.slice("cert-".length) };
  if (value.startsWith("photo-")) return { kind: "photo", id: value.slice("photo-".length) };
  return null;
}

export function hashFor(route: HashRoute): string {
  switch (route.kind) {
    case "project":
      return `#project-${route.slug}`;
    case "room":
      return `#room-${route.id}`;
    case "moments":
      return "#moments-all";
    case "post":
      return `#post-${route.slug}`;
    case "posts":
      return "#posts-all";
    case "cv":
      return "#cv";
    case "certificate":
      return `#cert-${route.id}`;
    case "photo":
      return `#photo-${route.id}`;
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState<HashRoute | null>(null);

  useEffect(() => {
    const read = () => setRoute(parseHash(window.location.hash));
    read();
    window.addEventListener("hashchange", read);
    window.addEventListener("popstate", read);
    return () => {
      window.removeEventListener("hashchange", read);
      window.removeEventListener("popstate", read);
    };
  }, []);

  /** Open an overlay, adding a history entry so Back closes it. */
  const open = useCallback((next: HashRoute) => {
    window.history.pushState(null, "", hashFor(next));
    setRoute(next);
  }, []);

  /**
   * Swap the current overlay for another without a new history entry. Stepping through a gallery
   * with the arrow keys would otherwise bury the page under one entry per image, so Back would have
   * to be pressed once for every certificate looked at.
   */
  const replace = useCallback((next: HashRoute) => {
    window.history.replaceState(null, "", hashFor(next));
    setRoute(next);
  }, []);

  /** Close the overlay and drop the hash, without leaving "#" in the address bar. */
  const close = useCallback(() => {
    window.history.pushState(null, "", window.location.pathname + window.location.search);
    setRoute(null);
  }, []);

  return { route, open, replace, close };
}
