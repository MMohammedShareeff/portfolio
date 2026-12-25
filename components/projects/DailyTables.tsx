import { cn } from "@/lib/cn";

const DAYS = [
  ["Mon", 150],
  ["Tue", 170],
  ["Wed", 140],
  ["Thu", 185],
  ["Fri", 160],
  ["Sat", 175],
  ["Today", 190],
] as const;

/** One table per day: the oldest leaves whole, and new logs land in today's. */
export function DailyTables() {
  return (
    <figure className="mt-10">
      <div aria-hidden="true" className="flex items-end gap-1.5 sm:gap-3">
        {DAYS.map(([day, height], index) => (
          <div
            key={day}
            style={{ height }}
            className={cn(
              "flex min-w-0 flex-1 items-end rounded-xl p-1.5 text-[0.8125rem] font-bold sm:p-3.5 sm:text-[1rem]",
              index === 0
                ? "day-out text-muted shadow-[inset_0_0_0_2px_var(--field)]"
                : index === DAYS.length - 1
                  ? "bg-gold text-on-gold"
                  : "bg-board text-white",
            )}
          >
            {day === "Today" ? (
              <>
                <span className="sm:hidden">Now</span>
                <span className="hidden sm:inline">Today</span>
              </>
            ) : (
              day
            )}
          </div>
        ))}
      </div>
      <figcaption className="mt-3.5 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[1rem] font-semibold">
        <span>Oldest day, dropped whole</span>
        <span>New logs land here</span>
      </figcaption>
    </figure>
  );
}
