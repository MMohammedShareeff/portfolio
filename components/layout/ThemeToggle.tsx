"use client";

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

  return (
    <button
      type="button"
      aria-label="Switch between light and dark theme"
      title="Switch between light and dark theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-line transition-colors hover:border-gold ${className}`}
    >
      <Moon aria-hidden="true" className="h-5 w-5 dark:hidden" />
      <Sun aria-hidden="true" className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
