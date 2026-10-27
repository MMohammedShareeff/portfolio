import { cn } from "@/lib/cn";
import type { Moment } from "@/content/moments";

/** The type badge on a moment card (CLAUDE.md section 7). */
export function Badge({ type, className }: { type: Moment["type"]; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-line px-2.5 py-0.5 text-ui font-semibold text-muted",
        className,
      )}
    >
      {type}
    </span>
  );
}
