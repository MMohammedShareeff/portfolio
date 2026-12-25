"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Mark } from "@/components/brand/Mark";
import type { MenuLink } from "@/content/sections";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "./ThemeToggle";

/** The top bar: three or four pages, the theme switch and one gold button. */
export function TopBar({
  name,
  links,
  contact,
}: {
  name: string;
  links: MenuLink[];
  contact: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  // With many extra pages the row needs a wider screen before it fits.
  const wide = links.length > 5;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="bg-board text-white">
      <a
        href="#main"
        className="sr-only rounded-(--radius-btn) bg-gold px-4 py-3 font-bold text-on-gold focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50"
      >
        Skip to content
      </a>

      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 py-4.5 nav:gap-x-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className={cn(
            "flex min-h-11 min-w-0 flex-1 items-center gap-3",
            wide ? "xl:flex-none" : "nav:flex-none",
          )}
        >
          <Mark className="h-8 w-10 shrink-0" />
          <span className="truncate font-display text-[1.0625rem] font-semibold">{name}</span>
        </Link>

        <div className={cn("flex items-center gap-2", wide ? "xl:order-last" : "nav:order-last")}>
          <ThemeToggle />
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="site-menu"
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-(--radius-btn) px-3 text-ui font-bold shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.5)] sm:px-3.5",
              wide ? "xl:hidden" : "nav:hidden",
            )}
          >
            {open ? (
              <X aria-hidden="true" className="h-4.5 w-4.5" />
            ) : (
              <Menu aria-hidden="true" className="h-4.5 w-4.5" />
            )}
            {/* Icon only on a phone, so the name beside it is never cut short. */}
            <span className="max-sm:sr-only">Menu</span>
          </button>
        </div>

        <nav
          id="site-menu"
          aria-label="Main"
          className={cn(
            "w-full flex-col gap-1 pt-3 text-ui font-semibold",
            open ? "flex" : "hidden",
            wide
              ? "xl:ml-auto xl:flex xl:w-auto xl:flex-row xl:items-center xl:gap-7 xl:pt-0"
              : "nav:ml-auto nav:flex nav:w-auto nav:flex-row nav:items-center nav:gap-7 nav:pt-0",
          )}
        >
          {links.map((link) => {
            const here = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={here ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center transition-colors hover:text-gold",
                  here && "text-gold nav:shadow-[inset_0_-2px_0_var(--gold)]",
                )}
              >
                {link.name}
              </Link>
            );
          })}
          {contact ? (
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center justify-center rounded-(--radius-btn) bg-gold px-5 font-bold text-on-gold hover:brightness-95"
            >
              {contact}
            </a>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
