"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * The document viewer's addresses, so a certificate can be linked to and Back closes it:
 * `#cv`, `#cert-{id}`, `#photo-{id}`. Any other hash is a normal anchor and is left alone.
 */
export type HashRoute =
  { kind: "cv" } | { kind: "certificate"; id: string } | { kind: "photo"; id: string };

export function parseHash(hash: string): HashRoute | null {
  const value = hash.replace(/^#/, "");
  if (value === "cv") return { kind: "cv" };
  if (value.startsWith("cert-")) return { kind: "certificate", id: value.slice(5) };
  if (value.startsWith("photo-")) return { kind: "photo", id: value.slice(6) };
  return null;
}

function hashFor(route: HashRoute): string {
  if (route.kind === "cv") return "#cv";
  return route.kind === "certificate" ? `#cert-${route.id}` : `#photo-${route.id}`;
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

  /** Next and previous in a gallery, without a history entry for every picture. */
  const replace = useCallback((next: HashRoute) => {
    window.history.replaceState(null, "", hashFor(next));
    setRoute(next);
  }, []);

  /** Closes the viewer and drops the hash, without leaving "#" in the address bar. */
  const close = useCallback(() => {
    window.history.pushState(null, "", window.location.pathname + window.location.search);
    setRoute(null);
  }, []);

  return { route, replace, close };
}
