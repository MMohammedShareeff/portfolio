"use client";

import type { MouseEvent, ReactNode } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";

/**
 * Triggers for the document viewer (T-053, CLAUDE.md section 8, point 4).
 *
 * They are real anchors to the viewer's hash, so they work before the viewer's chunk arrives, can
 * be opened in a new tab, and leave a history entry that Back undoes. The only thing these add is
 * the prefetch: hovering or focusing a trigger starts downloading the viewer, so the click itself
 * has nothing to wait for.
 */

/**
 * Requests the viewer chunk. It is the same module specifier `OverlayRouter` imports, so the
 * bundler treats it as one chunk and the second request is a cache hit, not a second download.
 */
export function prefetchDocumentViewer() {
  void import("./DocumentViewer");
}

const prefetchProps = {
  onMouseEnter: prefetchDocumentViewer,
  onFocus: prefetchDocumentViewer,
  onTouchStart: prefetchDocumentViewer,
} as const;

export function ViewerLink({
  hash,
  className,
  children,
  onClick,
  "aria-label": ariaLabel,
  title,
}: {
  /** The viewer hash, e.g. "#cv", "#cert-regional-finals", "#photo-hackathon". */
  hash: string;
  className?: string;
  children: ReactNode;
  /** Runs alongside the navigation, for a trigger that also has to close its own menu. */
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  "aria-label"?: string;
  title?: string;
}) {
  return (
    <a
      href={hash}
      className={className}
      onClick={onClick}
      aria-label={ariaLabel}
      title={title}
      {...prefetchProps}
    >
      {children}
    </a>
  );
}

export function ViewerButton({
  hash,
  variant,
  size,
  className,
  children,
  onClick,
}: {
  hash: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <Button
      href={hash}
      variant={variant}
      size={size}
      className={className}
      onClick={onClick}
      {...prefetchProps}
    >
      {children}
    </Button>
  );
}
