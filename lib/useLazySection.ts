"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Watches a section and reports when it nears the viewport (CLAUDE.md section 8).
 *
 * The observer uses a 400px top and bottom margin, so work starts while the section is still just
 * off screen. It fires once and then disconnects.
 *
 * Two jobs:
 *   - `onVisible` is the signal for expensive work such as fetching live stats;
 *   - `defer` additionally holds the section's content behind a skeleton until that moment, which
 *     is only worth doing for sections that cost real client JavaScript (decision D20).
 *
 * A deferred section also mounts immediately when the page's hash points at it, or when a menu
 * jump asks for it by name, so a link never lands on a skeleton (T-031).
 */
export function useLazySection<T extends HTMLElement = HTMLElement>(
  id: string,
  { defer = false, onVisible }: { defer?: boolean; onVisible?: () => void } = {},
) {
  // Generic so a caller can attach the ref to whatever element it already has: the chapter
  // wrapper is a <section>, but the live-stats block inside chapter 4 is a <div> (T-075).
  const ref = useRef<T>(null);
  const [mounted, setMounted] = useState(false);
  const onVisibleRef = useRef(onVisible);
  const firedRef = useRef(false);

  useEffect(() => {
    onVisibleRef.current = onVisible;
  }, [onVisible]);

  useEffect(() => {
    if (mounted && firedRef.current) return;

    const target = `#${id}`;

    // Deferred rather than set straight away: mounting synchronously inside the effect would
    // cascade renders, and a frame's delay also lets the skeleton's height settle before the
    // browser scrolls to the anchor.
    let frame = 0;
    const reveal = () => {
      if (!firedRef.current) {
        firedRef.current = true;
        onVisibleRef.current?.();
      }
      if (!defer) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setMounted(true));
    };

    if (defer && typeof window !== "undefined" && window.location.hash === target) {
      reveal();
    }

    function onHashChange() {
      if (window.location.hash === target) reveal();
    }
    function onRequest(event: Event) {
      if ((event as CustomEvent<string>).detail === id) reveal();
    }
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("section:request", onRequest);

    let observer: IntersectionObserver | undefined;
    const element = ref.current;
    if (element && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) reveal();
        },
        { rootMargin: "400px 0px" },
      );
      observer.observe(element);
    } else {
      // No observer support: show everything rather than nothing.
      reveal();
    }

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("section:request", onRequest);
    };
  }, [id, defer, mounted]);

  return { ref, mounted };
}

/** Ask a deferred section to mount now, then scroll to it once it has (T-031). */
export function requestSection(id: string) {
  window.dispatchEvent(new CustomEvent("section:request", { detail: id }));
}
