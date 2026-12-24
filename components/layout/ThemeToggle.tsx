"use client";

import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

/**
 * The "floodlight switch" (CLAUDE.md section 7).
 *
 * Both icons are always rendered and the dark class decides which one is visible, so the server
 * and client markup are identical and there is no mismatch and no flash of the wrong icon. The
 * current theme is read inside the click handler rather than during render, for the same reason.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  /** The new theme spreads out from the switch, where the browser can do it and motion is welcome. */
  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || !document.startViewTransition) return setTheme(next);

    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    // The colours have to be at their final values when the browser takes its picture.
    const root = document.documentElement;
    root.classList.add("theme-switching");
    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
      root.classList.toggle("dark", next === "dark");
      root.classList.toggle("light", next === "light");
    });
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 450, easing: "ease-out", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    transition.finished.finally(() => root.classList.remove("theme-switching"));
  }

  return (
    <button
      type="button"
      aria-label="Switch between light and dark theme"
      title="Switch between light and dark theme"
      onClick={toggle}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-line transition-colors hover:border-gold ${className}`}
    >
      <Moon aria-hidden="true" className="h-5 w-5 dark:hidden" />
      <Sun aria-hidden="true" className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
