import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** The 2x2 grid in chapter 1, and the result tiles in a project panel. */
export function StatTile({
  value,
  label,
  icon,
  className,
}: {
  value: ReactNode;
  label: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-(--radius-card) border border-line bg-surface p-4", className)}>
      {icon ? <div className="mb-3 w-fit rounded-xl bg-tint p-2 text-ink">{icon}</div> : null}
      <p className="font-display text-h2 font-bold">{value}</p>
      <p className="mt-1 text-ui font-semibold text-muted">{label}</p>
    </div>
  );
}
