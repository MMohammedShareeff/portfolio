import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Caveat chapter label above a Sora title, with an optional "View all" on the right
 * (CLAUDE.md section 6).
 */
export function SectionHeader({
  id,
  label,
  title,
  subtitle,
  action,
  onBoard = false,
  className,
}: {
  /** Used as the heading id, so the section can point at it with aria-labelledby. */
  id: string;
  label: string;
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode;
  onBoard?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div>
        <p
          className={cn(
            "font-chalk text-chalk md:text-chalk-lg",
            onBoard ? "text-gold" : "text-muted",
          )}
        >
          {label}
        </p>
        <h2 id={id} className="mt-1 font-display text-h2 font-bold md:text-h2-lg">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-3 max-w-(--container-prose) text-body italic">{subtitle}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
