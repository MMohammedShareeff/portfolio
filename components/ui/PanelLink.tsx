"use client";

import type { ReactNode } from "react";

/**
 * Triggers for the overlay panels (T-060, CLAUDE.md section 8, point 4).
 *
 * A real anchor to the panel's hash, so it works before the chunk arrives, can be opened in a new
 * tab, and leaves a history entry that Back undoes. What it adds is the prefetch: hovering or
 * focusing a trigger starts downloading that panel, so the click has nothing to wait for.
 *
 * The specifiers below are the same ones `OverlayRouter` imports, so the bundler treats each as one
 * chunk and the second request is a cache hit rather than a second download.
 */
const loaders = {
  project: () => import("@/components/panels/ProjectPanel"),
  room: () => import("@/components/panels/RoomPanel"),
  moments: () => import("@/components/panels/MomentsPanel"),
  post: () => import("@/components/panels/PostPanel"),
  posts: () => import("@/components/panels/PostsPanel"),
} as const;

export type PanelKind = keyof typeof loaders;

export function prefetchPanel(kind: PanelKind) {
  void loaders[kind]();
}

export function PanelLink({
  panel,
  hash,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  panel: PanelKind;
  /** `#project-{slug}`, `#room-{id}`, `#post-{slug}`, `#moments-all` or `#posts-all`. */
  hash: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}) {
  const prefetch = () => prefetchPanel(panel);

  return (
    <a
      href={hash}
      className={className}
      aria-label={ariaLabel}
      onMouseEnter={prefetch}
      onFocus={prefetch}
      onTouchStart={prefetch}
    >
      {children}
    </a>
  );
}
