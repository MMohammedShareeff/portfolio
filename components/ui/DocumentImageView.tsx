"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DocumentError, DocumentLoading } from "./DocumentStates";
import { cn } from "@/lib/cn";

/**
 * Image mode (T-052, CLAUDE.md section 7): an image certificate, a moment photo or a gallery image,
 * at full resolution, with scroll and pinch zoom, double-click or double-tap to zoom, and drag to
 * pan.
 *
 * A plain `<img>`, not `next/image`: the point of this view is the original file at its real
 * resolution, which is the opposite of what the image optimizer is for. It is also only ever
 * fetched when the viewer opens.
 *
 * Gestures are tracked with pointer events, so a mouse, a pen and a finger take the same path. The
 * only branch is pinch, which needs two pointers.
 *
 * Zoom and pan are plain state with no reset effect: the viewer gives this component a `key` of the
 * file path, so moving to the next image remounts it and the state starts clean.
 */

const MIN_ZOOM = 1;
const MAX_ZOOM = 6;
/** A horizontal drag this long at zoom 1 means "next document" rather than a pan. */
const SWIPE_DISTANCE = 60;

export type DocumentImageViewProps = {
  file: string;
  title: string;
  downloadName?: string;
  onPrevious?: () => void;
  onNext?: () => void;
};

type Point = { x: number; y: number };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function DocumentImageView({
  file,
  title,
  downloadName,
  onPrevious,
  onNext,
}: DocumentImageViewProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });

  // Gesture bookkeeping. Refs, not state: these change on every pointer event and nothing renders
  // from them directly.
  const pointers = useRef(new Map<number, Point>());
  const dragStart = useRef<{ pointer: Point; offset: Point; zoom: number } | null>(null);
  const pinchStart = useRef<{ distance: number; zoom: number } | null>(null);
  const lastTap = useRef(0);

  const reset = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  /** Zooms towards a point in the frame, so what is under the cursor stays under the cursor. */
  const zoomTo = useCallback((nextZoom: number, focus?: Point) => {
    const frame = frameRef.current;
    setZoom((currentZoom) => {
      const clamped = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
      if (clamped === currentZoom) return currentZoom;

      if (frame && focus) {
        const rect = frame.getBoundingClientRect();
        const centre = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        const ratio = clamped / currentZoom;
        setOffset((currentOffset) => ({
          x: (currentOffset.x + centre.x - focus.x) * ratio - (centre.x - focus.x),
          y: (currentOffset.y + centre.y - focus.y) * ratio - (centre.y - focus.y),
        }));
      }
      if (clamped === MIN_ZOOM) setOffset({ x: 0, y: 0 });
      return clamped;
    });
  }, []);

  // Scroll to zoom. Registered by hand with { passive: false }, because React's onWheel is passive
  // and cannot preventDefault, which would let the page behind the dialog scroll instead.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    function onWheel(event: WheelEvent) {
      event.preventDefault();
      const factor = Math.exp(-event.deltaY / 400);
      setZoom((currentZoom) => {
        const next = clamp(currentZoom * factor, MIN_ZOOM, MAX_ZOOM);
        if (next === MIN_ZOOM) setOffset({ x: 0, y: 0 });
        return next;
      });
    }

    frame.addEventListener("wheel", onWheel, { passive: false });
    return () => frame.removeEventListener("wheel", onWheel);
  }, []);

  const onPointerDown = (event: React.PointerEvent) => {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture?.(event.pointerId);

    if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      pinchStart.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), zoom };
      dragStart.current = null;
      return;
    }

    dragStart.current = { pointer: { x: event.clientX, y: event.clientY }, offset, zoom };
  };

  const onPointerMove = (event: React.PointerEvent) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size === 2 && pinchStart.current) {
      const [a, b] = Array.from(pointers.current.values());
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const start = pinchStart.current;
      zoomTo((distance / start.distance) * start.zoom, {
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
      });
      return;
    }

    const start = dragStart.current;
    // Panning only makes sense once the image is bigger than its frame. At zoom 1 the same drag is
    // read as a swipe between documents, on pointer up.
    if (!start || start.zoom <= MIN_ZOOM) return;

    setOffset({
      x: start.offset.x + (event.clientX - start.pointer.x),
      y: start.offset.y + (event.clientY - start.pointer.y),
    });
  };

  const onPointerUp = (event: React.PointerEvent) => {
    const start = dragStart.current;
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;

    if (start && start.zoom <= MIN_ZOOM) {
      const dx = event.clientX - start.pointer.x;
      const dy = event.clientY - start.pointer.y;
      // Mostly sideways and far enough: the next document. Mostly vertical is left alone, so a
      // scroll through a tall image is never mistaken for a swipe.
      if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx > 0) onPrevious?.();
        else onNext?.();
        dragStart.current = null;
        return;
      }
    }

    // Double tap and double click both land here, so one branch covers both (CLAUDE.md section 7).
    const now = Date.now();
    const moved = start
      ? Math.hypot(event.clientX - start.pointer.x, event.clientY - start.pointer.y)
      : 0;
    if (moved < 10) {
      if (now - lastTap.current < 300) {
        if (zoom > MIN_ZOOM) reset();
        else zoomTo(2.5, { x: event.clientX, y: event.clientY });
        lastTap.current = 0;
      } else {
        lastTap.current = now;
      }
    }

    dragStart.current = null;
  };

  if (status === "error") {
    return (
      <div className="flex h-full items-center justify-center overflow-auto p-4">
        <DocumentError file={file} downloadName={downloadName} />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-2">
        {/* The same rule as the PDF toolbar (T-160): the percentage becomes a reset **only while
            there is something to reset**. Before this there was no reset at all here — a reader who
            had zoomed in could get back only by finding the double-click, which is a gesture, not a
            control, and is not available to a keyboard at all. */}
        {zoom === MIN_ZOOM ? (
          <p className="text-ui font-semibold text-muted tabular-nums">100%</p>
        ) : (
          <button
            type="button"
            onClick={reset}
            aria-label="Reset zoom"
            title="Reset zoom"
            className={cn(
              "rounded-(--radius-btn) border border-line px-3 py-1 text-ui font-semibold tabular-nums",
              "transition-colors hover:border-gold",
            )}
          >
            {Math.round(zoom * 100)}%
          </button>
        )}
        <p className="text-ui text-muted">
          <span className="hidden md:inline">Scroll or double-click to zoom, drag to pan</span>
          <span className="md:hidden">Pinch or double-tap to zoom</span>
        </p>
      </div>

      <div
        ref={frameRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn(
          "relative min-h-0 flex-1 touch-none overflow-hidden",
          zoom > MIN_ZOOM ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in",
        )}
      >
        {status === "loading" ? (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <DocumentLoading />
          </div>
        ) : null}

        <div className="flex h-full w-full items-center justify-center p-2 md:p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={file}
            alt={title}
            draggable={false}
            onLoad={() => setStatus("ready")}
            onError={() => setStatus("error")}
            style={{
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
            }}
            className={cn(
              "max-h-full max-w-full object-contain select-none",
              // No transition while a gesture is running: the transform has to track the finger.
              zoom === MIN_ZOOM && "motion-safe:transition-transform motion-safe:duration-200",
              status === "loading" && "opacity-0",
            )}
          />
        </div>
      </div>
    </div>
  );
}
