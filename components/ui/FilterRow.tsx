"use client";

import { cn } from "@/lib/cn";

/** A row of choices over a list, each with how many it holds. */
export function FilterRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: [string, number][];
  value: string;
  onChange: (value: string) => void;
}) {
  const total = options.reduce((sum, [, count]) => sum + count, 0);
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {([["all", total], ...options] as [string, number][]).map(([name, count]) => (
        <button
          key={name}
          type="button"
          onClick={() => onChange(name)}
          aria-pressed={value === name}
          className={cn(
            "inline-flex min-h-11 items-center gap-2 rounded-(--radius-btn) px-4 text-ui font-bold transition-colors",
            value === name ? "bg-board text-white" : "bg-tint text-ink hover:bg-line",
          )}
        >
          {name === "all" ? "All" : name}
          <span className="font-semibold opacity-75">{count}</span>
        </button>
      ))}
    </div>
  );
}

/** How often each value turns up, by name. */
export function tally(values: string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort((a, b) => a[0].localeCompare(b[0]));
}
