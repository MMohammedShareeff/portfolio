"use client";

import { useEffect, useState } from "react";

/**
 * Tracks which chapter is currently in view, for the route map (T-032).
 *
 * The observer's root margin squeezes the viewport down to a thin band about a third of the way
 * from the top. A section counts as active while it crosses that band, which stops short sections
 * from stealing the highlight and stops two neighbours from fighting over it mid-scroll. When the
 * band happens to be empty, between two sections, the previous chapter stays active rather than
 * the map going blank.
 */
export function useActiveChapter(ids: string[]): string {
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        // Keep document order, so scrolling up and down both land on the same chapter.
        const next = ids.find((id) => visible.has(id));
        if (next) setActiveId(next);
        // Above the first chapter there is only the hero, and nothing in the menu is "here".
        else if (elements[0].getBoundingClientRect().top > window.innerHeight * 0.3)
          setActiveId("");
      },
      { rootMargin: "-30% 0px -65% 0px", threshold: 0 },
    );

    for (const element of elements) observer.observe(element);
    return () => observer.disconnect();
  }, [ids]);

  return activeId;
}
