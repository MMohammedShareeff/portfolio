"use client";

import { motion } from "framer-motion";
import { chalkStroke, type ChalkProps } from "./chalk-base";

/** A loop that overshoots where it closes, the way a circle drawn in one go does. */
export function ChalkCircle({
  size = 120,
  rotate = 0,
  draw = false,
  strokeWidth = 2,
  className,
}: ChalkProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      style={{ transform: `rotate(${rotate}deg)` }}
      className={className}
    >
      <motion.path
        d="M88 20C66 6 30 12 18 36 6 60 18 94 46 104c26 9 56-4 62-28 5-21-6-42-28-52-6-3-12-4-18-4"
        {...chalkStroke}
        strokeWidth={strokeWidth}
        strokeDasharray="8 8"
        initial={draw ? { pathLength: 0 } : false}
        animate={draw ? { pathLength: 1 } : undefined}
        transition={{ duration: 0.9, ease: "easeInOut" }}
      />
    </svg>
  );
}
