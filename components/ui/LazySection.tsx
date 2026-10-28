"use client";

import type { ReactNode } from "react";
import { useLazySection } from "@/lib/useLazySection";
import { Skeleton } from "./Skeleton";

/**
 * Owns the wrapper for every chapter below the hero: the `id` anchors point at, the heading
 * association, the scroll offset under the sticky nav, and the near-viewport signal.
 *
 * **On deferring (decision D20).** CLAUDE.md section 8 originally said to hold every section
 * behind a skeleton until it neared the viewport. In the App Router that backfires for a chapter
 * built from server components: its markup is already in the payload the browser receives, and it
 * ships no client JavaScript, so gating it saves nothing. All it does is take the content out of
 * the crawlable DOM and out of the no-JavaScript experience, which fights section 14's SEO
 * targets. Measured on the production build: with the gate on, none of the eight chapters' text
 * appeared in the rendered markup, only inside the inlined payload script.
 *
 * So deferring is now opt-in through `defer`, for sections that genuinely cost client JavaScript,
 * such as the charts in the competitive programming chapter. Everything else renders normally and
 * uses `onVisible` to hold back the expensive part, which is the fetching, not the markup.
 */
export function LazySection({
  id,
  labelledBy,
  minHeight,
  className,
  defer = false,
  onVisible,
  children,
}: {
  id: string;
  labelledBy: string;
  /** Must match the finished section's height closely, or the page will shift (CLS). */
  minHeight: string;
  className?: string;
  /** Hold the content behind a skeleton until it nears the viewport. */
  defer?: boolean;
  /** Called once when the section first comes near the viewport. */
  onVisible?: () => void;
  children: ReactNode;
}) {
  const { ref, mounted } = useLazySection(id, { defer, onVisible });
  const show = !defer || mounted;

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={show ? labelledBy : undefined}
      aria-busy={show ? undefined : true}
      // `reveal` is the one section entrance (CLAUDE.md section 9), defined in globals.css and
      // driven by scroll position, so a chapter stays plain server markup.
      className={`reveal scroll-mt-20 ${className ?? ""}`}
    >
      {show ? (
        children
      ) : (
        <div
          className={`mx-auto flex max-w-(--container-content) flex-col justify-center gap-4 px-4 py-16 md:py-24 ${minHeight}`}
        >
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-72 max-w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      )}
    </section>
  );
}
