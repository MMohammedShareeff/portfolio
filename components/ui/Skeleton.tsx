import { cn } from "@/lib/cn";

/** Loading block in --tint with a subtle shimmer. The shimmer is dropped under reduced motion. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-(--radius-card) bg-tint",
        "motion-safe:after:absolute motion-safe:after:inset-0 motion-safe:after:animate-[shimmer_1.6s_infinite]",
        "motion-safe:after:bg-gradient-to-r motion-safe:after:from-transparent motion-safe:after:via-white/25 motion-safe:after:to-transparent",
        className,
      )}
    />
  );
}
