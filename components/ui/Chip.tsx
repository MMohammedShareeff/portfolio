import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Skill and tech chips. `dashed` is the hero's interest pills (CLAUDE.md section 6). */
export function Chip({
  children,
  dashed = false,
  className,
}: {
  children: ReactNode;
  dashed?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-ui font-semibold",
        dashed ? "border border-dashed border-current" : "bg-tint text-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}
