"use client";

import { motion } from "framer-motion";
import { chalkStroke, type ChalkProps } from "./chalk-base";

/** A faint halfway line and centre circle, for the board bands. */
export function PitchLines({
  size = 400,
  rotate = 0,
  draw = false,
  strokeWidth = 1.5,
  className,
}: ChalkProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 240"
      width={size}
      height={(size * 240) / 400}
      style={{ transform: `rotate(${rotate}deg)` }}
      className={className}
    >
      <motion.path
        d="M200 2v236"
        {...chalkStroke}
        strokeWidth={strokeWidth}
        strokeDasharray="6 10"
        initial={draw ? { pathLength: 0 } : false}
        animate={draw ? { pathLength: 1 } : undefined}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />
      <motion.path
        d="M200 78c24 0 43 19 43 42s-19 42-43 42-42-19-42-42 18-42 42-42"
        {...chalkStroke}
        strokeWidth={strokeWidth}
        strokeDasharray="6 10"
        initial={draw ? { pathLength: 0 } : false}
        animate={draw ? { pathLength: 1 } : undefined}
        transition={{ duration: 1, delay: 0.2, ease: "easeInOut" }}
      />
    </svg>
  );
}
