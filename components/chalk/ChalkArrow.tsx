"use client";

import { motion } from "framer-motion";
import { chalkStrokeFor, type ChalkProps } from "./chalk-base";

/**
 * A curved, dashed play arrow with an arrowhead. The curve is deliberately uneven so it reads as
 * hand-drawn rather than a perfect quadratic.
 */
export function ChalkArrow({
  size = 160,
  rotate = 0,
  draw = false,
  strokeWidth = 2,
  tone = "chalk",
  className,
}: ChalkProps) {
  const stroke = chalkStrokeFor(tone);
  const path = "M4 46C26 18 54 6 84 12c22 4 38 18 50 34";
  const head = "M134 46l1-16M134 46l-15-5";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 144 56"
      width={size}
      height={(size * 56) / 144}
      style={{ transform: `rotate(${rotate}deg)` }}
      className={className}
    >
      <motion.path
        d={path}
        {...stroke}
        strokeWidth={strokeWidth}
        strokeDasharray="7 7"
        initial={draw ? { pathLength: 0 } : false}
        animate={draw ? { pathLength: 1 } : undefined}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />
      <motion.path
        d={head}
        {...stroke}
        strokeWidth={strokeWidth}
        initial={draw ? { opacity: 0 } : false}
        animate={draw ? { opacity: 1 } : undefined}
        transition={{ delay: 0.7, duration: 0.2 }}
      />
    </svg>
  );
}
