"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Shows the first `step` items of a list and adds another `step` as you reach the end (T-156).
 *
 * **The button is the feature; the observer is the convenience.** A sentinel that loads more when
 * it scrolls into view is pleasant, but it needs an `IntersectionObserver` and a scroll, so on its
 * own it would strand anyone on a keyboard, a screen reader or a browser without the API at item
 * six with no way forward. The "Load more" button is always rendered when there is more, and the
 * observer simply presses it early. That ordering is CLAUDE.md section 13: everything must be
 * usable with the keyboard.
 *
 * **`resetKey`, not the array.** A filtered list is a fresh array on every render, so depending on
 * the array itself would reset the count on every render and never show item seven. The caller
 * passes whatever actually changed — the chosen tag, say — and the count goes back to the first
 * page only when that does.
 */
export function useIncrementalList<T>(
  items: readonly T[],
  { step = 6, resetKey }: { step?: number; resetKey?: string | number } = {},
) {
  const [count, setCount] = useState(step);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(() => {
    setCount((current) => current + step);
  }, [step]);

  // Reset **during render**, not in an effect. React's own guidance for "adjust state when a prop
  // changes", and the only version this project's lint allows: a `setState` in an effect body
  // cascades a second render, which `react-hooks/set-state-in-effect` rejects outright.
  const [lastKey, setLastKey] = useState(resetKey);
  if (resetKey !== lastKey) {
    setLastKey(resetKey);
    setCount(step);
  }

  const total = items.length;
  const hasMore = count < total;

  useEffect(() => {
    const element = sentinelRef.current;
    if (!element || !hasMore || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      // Enough margin that the next page is in place before the end of the list is reached.
      { rootMargin: "300px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [hasMore, loadMore, count, total]);

  return {
    visible: items.slice(0, count),
    hasMore,
    loadMore,
    sentinelRef,
    remaining: Math.max(0, total - count),
  };
}
