"use client";

import { requestSection } from "./useLazySection";

/**
 * Jump to a chapter that may not have mounted yet (T-031).
 *
 * A plain anchor jump to a section still showing its skeleton lands on the skeleton, and then the
 * real content mounts underneath and the page ends up in the wrong place. So this asks the
 * section to mount first, waits for it, and only then scrolls.
 *
 * It waits by watching the element's height: once it stops growing between frames the content is
 * in, and the scroll goes to the settled position. The deadline stops it waiting forever if a
 * section never changes height.
 */
export function scrollToChapter(id: string) {
  requestSection(id);

  const element = document.getElementById(id);
  if (!element) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const deadline = performance.now() + 600;
  let lastHeight = -1;

  const settle = () => {
    const height = element.getBoundingClientRect().height;
    const stable = height === lastHeight;
    lastHeight = height;

    if (stable || performance.now() > deadline) {
      element.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      if (window.location.hash !== `#${id}`) {
        window.history.pushState(null, "", `#${id}`);
      }
      return;
    }
    requestAnimationFrame(settle);
  };

  requestAnimationFrame(settle);
}
