"use client";

import { useEffect } from "react";

/**
 * Plays each block's entrance **once**, as it reaches the screen (T-157).
 *
 * The owner asked twice for content to be seen arriving. The scroll-linked version it replaces
 * could not do that, for a structural reason rather than a tuning one: a view timeline has no
 * duration, so the entrance only advances while the wheel is turning and is finished the moment it
 * stops. One flick and everything below has already played; a slow scroll leaves blocks sitting
 * half-faded. A one-shot owns its own 0.55s and therefore always completes in front of the eye.
 *
 * **Nothing is hidden unless this is running.** The stylesheet hides nothing on its own: the
 * `reveal-pending` rule is behind `html[data-reveal="on"]`, and that attribute is set here, after
 * hydration. So JavaScript failing to load, failing to parse or failing to run can only ever leave
 * readable content readable — which is the rule in CLAUDE.md section 9 that D31 chose CSS to
 * satisfy, met here by a different route.
 *
 * **Only what is below the fold is ever hidden.** Anything already on screen when this runs is left
 * exactly as the server rendered it, so hydration cannot make visible content blink. That also caps
 * the blast radius: in the worst imaginable case, the only elements that could be stuck invisible
 * are ones nobody has scrolled to yet.
 *
 * **The stagger is per batch, not per `nth-child`.** Items that arrive in the same observer
 * callback — a row of cards — are delayed 70ms apart so they cascade. A block arriving on its own
 * gets no delay at all, where a delay baked into `nth-child` would have made a single late card
 * hang for a third of a second before moving.
 *
 * It reads the same `.stagger` containers the CSS always used, so no markup changed, and it applies
 * the same two exclusions: a container that staggers its own children does not animate itself, and
 * neither does an element holding one further down.
 */
const STEP_MS = 70;
/** At most six items cascade; past that they share the last step rather than drifting further. */
const MAX_STEPS = 5;

export function RevealOnScroll() {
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
      { rootMargin: "0px 0px -8% 0px", threshold: 0 },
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
  }, []);

  return null;
}
