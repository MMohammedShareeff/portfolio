"use client";

import { useCountUp } from "@/lib/useCountUp";

/**
 * A live figure that counts up to itself the first time you scroll to it (T-156).
 *
 * **It reserves its final width.** A count from 0 to 1369 is one digit wide, then two, then four,
 * and a number that grows sideways drags the text beside it across the screen — which is layout
 * shift caused by decoration, the thing CLAUDE.md section 17 refuses outright. `tabular-nums` makes
 * every digit exactly one `ch`, so the final string's length in `ch` is an exact reservation rather
 * than an estimate, and CLS stays at zero whatever the number turns out to be.
 *
 * The reasoning for starting at the real value, and for not animating a number that is already on
 * screen, lives in `lib/useCountUp.ts`.
 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const { ref, display } = useCountUp(value);

  return (
    <span
      ref={ref}
      className={`inline-block tabular-nums ${className ?? ""}`}
      style={{ minWidth: `${String(value).length}ch` }}
    >
      {display}
    </span>
  );
}
