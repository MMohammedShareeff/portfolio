"use client";

import dynamic from "next/dynamic";
import { useCallback } from "react";
import { galleryForRoute } from "@/lib/documents";
import { parseHash, useHashRoute } from "@/lib/useHashRoute";

/**
 * Opens the CV, a certificate or a photo over whichever page asked for it: `#cv`, `#cert-{id}` and
 * `#photo-{id}`. The viewer is only downloaded the first time one of them is opened.
 */
const DocumentViewer = dynamic(() => import("@/components/ui/DocumentViewer"), { ssr: false });

export function DocumentRouter() {
  const { route, replace, close } = useHashRoute();

  const onNavigate = useCallback(
    (hash: string) => {
      const next = parseHash(hash);
      if (next) replace(next);
    },
    [replace],
  );

  const gallery = route ? galleryForRoute(route) : null;
  if (!gallery) return null;
  return <DocumentViewer gallery={gallery} onNavigate={onNavigate} onClose={close} />;
}
