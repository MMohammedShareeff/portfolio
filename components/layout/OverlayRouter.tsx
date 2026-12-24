"use client";

import dynamic from "next/dynamic";
import { useCallback } from "react";
import { galleryForRoute } from "@/lib/documents";
import { parseHash, useHashRoute } from "@/lib/useHashRoute";

/**
 * Listens for overlay hashes and opens the matching overlay (T-033, T-053, T-060).
 *
 *   #cv, #cert-{id}, #photo-{id}   the document viewer
 *   #project-{slug}                the project case study panel
 *   #room-{id}                     a hobby room
 *   #moments-all, #posts-all       every moment, every post
 *   #post-{slug}                   one post
 *
 * Each overlay is imported dynamically and only requested on its first open, so react-pdf, the
 * image gestures and the panels cost the home page nothing (CLAUDE.md section 8, point 4).
 * `components/ui/PanelLink.tsx` and `ViewerLink.tsx` prefetch the same chunks on hover.
 *
 * A panel and the viewer can be open at once, which is the point of the viewer's higher z-index:
 * a gallery inside a panel opens a document over the top of it.
 */
const DocumentViewer = dynamic(() => import("@/components/ui/DocumentViewer"), { ssr: false });
const ProjectPanel = dynamic(() => import("@/components/panels/ProjectPanel"), { ssr: false });
const RoomPanel = dynamic(() => import("@/components/panels/RoomPanel"), { ssr: false });
const MomentsPanel = dynamic(() => import("@/components/panels/MomentsPanel"), { ssr: false });

const PostPanel = dynamic(() => import("@/components/panels/PostPanel"), { ssr: false });
const PostsPanel = dynamic(() => import("@/components/panels/PostsPanel"), { ssr: false });

export function OverlayRouter() {
  const { route, open, replace, close } = useHashRoute();

  const onNavigate = useCallback(
    (hash: string) => {
      const next = parseHash(hash);
      if (next) replace(next);
    },
    [replace],
  );

  // Moving between projects or rooms inside an open panel is a new place, so it pushes a history
  // entry: Back returns to the project you were reading rather than closing the panel outright.
  const openProject = useCallback((slug: string) => open({ kind: "project", slug }), [open]);
  const openRoom = useCallback((id: string) => open({ kind: "room", id }), [open]);

  if (!route) return null;

  switch (route.kind) {
    case "project":
      return <ProjectPanel slug={route.slug} onClose={close} onOpenProject={openProject} />;
    case "room":
      return <RoomPanel id={route.id} onClose={close} onOpenRoom={openRoom} />;
    case "moments":
      return <MomentsPanel onClose={close} />;
    case "post":
      return <PostPanel slug={route.slug} onClose={close} />;
    case "posts":
      return <PostsPanel onClose={close} />;
    default: {
      const gallery = galleryForRoute(route);
      if (!gallery) return null;
      return <DocumentViewer gallery={gallery} onNavigate={onNavigate} onClose={close} />;
    }
  }
}
