"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts a number up to its real value, once, when it first scrolls into view (T-156).
 *
 * **It starts at the final value, never at zero.** The number is server-rendered and is real
 * content, so the markup has to contain it: CLAUDE.md section 9 forbids holding content back for an
 * animation, and a figure that reads 0 without JavaScript would be worse than no animation — it
 * would be a wrong number. The zero only ever exists in the browser, after hydration, while the
 * element is off screen.
 *
 * **A number already in view when the page loads does not animate.** Going final → 0 → final in
 * front of somebody who is already reading it is a flicker, not an entrance. The first observer
 * callback tells us which case we are in, so the decision costs nothing.
 *
 * **A later value wins immediately.** These figures are live (D30): the server renders the last
 * known value and the fetch replaces it. If that lands mid-count, the animation retargets; if it
 * lands after, the number simply changes. The count is decoration on top of the real value, and it
 * never delays or overrides it.
 *
 * Under `prefers-reduced-motion` nothing moves at all, which is section 9's rule, and with no
 * `IntersectionObserver` the value is simply shown.
 */
const DURATION = 900;

/** Ease-out cubic: fast first, settling at the end, with no overshoot (section 9: nothing bounces). */
function ease(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function useCountUp(value: number) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  // The latest target, readable from inside the animation frame without restarting the effect.
  const target = useRef(value);
  const settled = useRef(false);

  useEffect(() => {
    target.current = value;
    // Already finished, never started, or no animation at all: just show the truth.
    if (settled.current) setDisplay(value);
  }, [value]);

  useEffect(() => {
    const element = ref.current;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (!element || reduced || typeof IntersectionObserver === "undefined") {
      settled.current = true;
      return;
    }

    let frame = 0;
    let first = true;

    const run = () => {
      const start = performance.now();
      const from = 0;
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / DURATION);
        const current = from + (target.current - from) * ease(progress);
        setDisplay(progress === 1 ? target.current : Math.round(current));
        if (progress < 1) {
          frame = requestAnimationFrame(step);
        } else {
          settled.current = true;
        }
      };
      frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (first) {
          first = false;
          // In view before anyone scrolled: it has already been read, so leave it alone.
          if (entry.isIntersecting) {
            settled.current = true;
            observer.disconnect();
            return;
          }
          // Off screen: the zero is invisible, so there is nothing to flicker.
          setDisplay(0);
          return;
        }

        if (entry.isIntersecting) {
          observer.disconnect();
          run();
        }
      },
      // A little early, so the count is already moving by the time the figure is comfortably read.
      { rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(element);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
    // Mount only: `value` is tracked through `target`, so a live update must not restart the count.
  }, []);

  return { ref, display };
}
