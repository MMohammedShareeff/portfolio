"use client";

import { useEffect } from "react";
import { useHashRoute } from "@/lib/useHashRoute";

/**
 * Listens for overlay hashes and opens the matching overlay (T-033).
 *
 * None of the overlays exist yet: the project, room and moments panels are phase 6 and the
 * document viewer is phase 5. Until then this resolves the route and logs what it would open, so
 * the routing itself can be checked with a direct link such as /#cv.
 */
export function OverlayRouter() {
  const { route } = useHashRoute();

  useEffect(() => {
    if (!route) return;
    // TODO(T-050, T-060): replace with the document viewer and the overlay panels.
    console.info("[overlay] would open:", route);
  }, [route]);

  return null;
}
