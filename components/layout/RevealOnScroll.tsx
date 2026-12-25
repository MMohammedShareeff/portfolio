"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * "Arrive": each block below the fold rises once as it reaches the screen.
 *
 * Nothing is hidden unless this is running. The stylesheet waits for `data-reveal`, which is set
 * here, and only blocks that are off screen at that moment are marked, so nothing on screen blinks
 * and a script that never loads leaves every word readable. Blocks that arrive together cascade.
 */
const STEP_MS = 70;
/** At most six items cascade; past that they share the last step rather than drifting further. */
const MAX_STEPS = 5;

export function RevealOnScroll() {
  // Each page has its own blocks to watch.
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;

    if (
      typeof IntersectionObserver === "undefined" ||
      !window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches
    ) {
      return;
    }

    const items = Array.from(document.querySelectorAll<HTMLElement>(".stagger > *")).filter(
      (element) => !element.classList.contains("stagger") && !element.querySelector(".stagger"),
    );

    // Below the fold only. The 0.9 keeps a block that is just peeking in from being hidden and
    // then animated under the reader's nose.
    const pending = items.filter(
      (element) => element.getBoundingClientRect().top > window.innerHeight * 0.9,
    );
    if (pending.length === 0) return;

    root.dataset.reveal = "on";
    for (const element of pending) element.classList.add("reveal-pending");

    const observer = new IntersectionObserver(
      (entries) => {
        const arriving = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        arriving.forEach((entry, index) => {
          const element = entry.target as HTMLElement;
          observer.unobserve(element);
          element.style.animationDelay = `${Math.min(index, MAX_STEPS) * STEP_MS}ms`;
          element.classList.add("reveal-in");
        });
      },
      // The negative bottom margin starts the entrance once the block is properly on screen rather
      // than the instant its first pixel appears, which is where the eye already is.
      // The huge top margin counts a block that was jumped over as arrived, so none stays hidden.
      { rootMargin: "100000px 0px -8% 0px", threshold: 0 },
    );

    for (const element of pending) observer.observe(element);

    return () => {
      observer.disconnect();
      delete root.dataset.reveal;
      for (const element of pending) {
        element.classList.remove("reveal-pending", "reveal-in");
        element.style.animationDelay = "";
      }
    };
  }, [pathname]);

  return null;
}
