"use client";

import { motion } from "framer-motion";

/**
 * The gold marker stroke under "Competitive Programmer" in the hero (CLAUDE.md section 6).
 * This one is gold rather than chalk, and solid rather than dashed, because it is a highlighter
 * mark and not a tactics line.
 */
export function ChalkUnderline({
  size = 280,
  draw = false,
  strokeWidth = 6,
  className,
}: {
  size?: number;
  draw?: boolean;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 16"
      width={size}
      height={(size * 16) / 280}
      className={className}
      preserveAspectRatio="none"
    >
      <motion.path
        d="M4 11c56-5 112-7 168-6 36 1 72 3 104 6"
        stroke="var(--gold)"
        strokeLinecap="round"
        fill="none"
        strokeWidth={strokeWidth}
        initial={draw ? { pathLength: 0 } : false}
        animate={draw ? { pathLength: 1 } : undefined}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
    </svg>
  );
}
