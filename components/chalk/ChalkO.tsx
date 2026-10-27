"use client";

import { motion } from "framer-motion";
import { chalkStroke, type ChalkProps } from "./chalk-base";

/** A marker O, the counterpart to ChalkX. Smaller and solid rather than dashed. */
export function ChalkO({
  size = 40,
  rotate = 0,
  draw = false,
  strokeWidth = 2.5,
  className,
}: ChalkProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      style={{ transform: `rotate(${rotate}deg)` }}
      className={className}
    >
      <motion.path
        d="M28 8C20 3 9 6 6 14c-3 9 3 19 13 21 9 2 17-4 18-12 1-7-4-13-11-15"
        {...chalkStroke}
        strokeWidth={strokeWidth}
        initial={draw ? { pathLength: 0 } : false}
        animate={draw ? { pathLength: 1 } : undefined}
        transition={{ duration: 0.45, ease: "easeInOut" }}
      />
    </svg>
  );
}
