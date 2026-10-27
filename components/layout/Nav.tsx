"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/Button";
import { ChalkX } from "@/components/chalk/ChalkX";
import { ChalkO } from "@/components/chalk/ChalkO";
import { chapters } from "@/content/chapters";
import { profile } from "@/content/profile";
import { useActiveChapter } from "@/lib/useActiveChapter";
import { scrollToChapter } from "@/lib/scrollToChapter";
import { cn } from "@/lib/cn";

export function Nav() {
  const [open, setOpen] = useState(false);
  const chapterIds = useMemo(() => chapters.map((chapter) => chapter.id), []);
  const activeId = useActiveChapter(chapterIds);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // Esc closes, focus is trapped while open, and focus returns to the hamburger on close
  // (CLAUDE.md sections 7 and 13).
  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    const selector =
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';
    panel?.querySelector<HTMLElement>(selector)?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !panel) return;

      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter(
        (el) => el.offsetParent !== null,
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-board pt-[env(safe-area-inset-top)] text-on-board">
      <div className="mx-auto flex max-w-(--container-content) items-center justify-between gap-4 px-4 py-3">
        <a href="#top" className="flex shrink-0 items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed border-gold font-display text-sm font-bold">
            {profile.initials}
          </span>
          <span className="font-display text-base font-bold">{profile.name}</span>
        </a>

        <nav aria-label="Chapters" className="hidden items-center gap-4 xl:flex">
          {chapters.map((chapter) => {
            const isActive = chapter.id === activeId;
            return (
              <a
                key={chapter.id}
                href={`#${chapter.id}`}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
                    return;
                  event.preventDefault();
                  scrollToChapter(chapter.id);
                }}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "text-ui font-semibold whitespace-nowrap transition-colors hover:text-gold",
                  isActive && "text-gold",
                )}
              >
                {chapter.short}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle className="border-on-board/40" />

          {/* TODO(T-052): open the CV in the Document viewer instead of a new tab. */}
          <Button
            href={profile.cv.file}
            target="_blank"
            rel="noopener noreferrer"
            size="sm"
            className="hidden sm:inline-flex"
          >
            View CV
          </Button>
          <a
            href={profile.cv.file}
            download
            aria-label="Download CV"
            title="Download CV"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-on-board/40 transition-colors hover:border-gold"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
          </a>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="chapter-menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-on-board/40 transition-colors hover:border-gold xl:hidden"
          >
            <Menu aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        id="chapter-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        className={cn(
          "fixed inset-0 z-50 overflow-y-auto bg-board px-6 py-6 text-on-board xl:hidden",
          "pt-[max(1.5rem,env(safe-area-inset-top))]",
        )}
      >
        <div className="flex items-center justify-between">
          <span className="font-display text-base font-bold">{profile.name}</span>
          <button
            type="button"
            onClick={() => {
              close();
              triggerRef.current?.focus();
            }}
            aria-label="Close menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-on-board/40 transition-colors hover:border-gold"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Chapters" className="mt-8 flex flex-col gap-1">
          {chapters.map((chapter, index) => (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              onClick={(event) => {
                // The target section may still be a skeleton, so mount it before scrolling
                // (T-031). Modified clicks are left to the browser.
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                event.preventDefault();
                close();
                scrollToChapter(chapter.id);
              }}
              aria-current={chapter.id === activeId ? "true" : undefined}
              className={cn(
                "flex items-baseline gap-3 py-3 hover:text-gold",
                chapter.id === activeId && "text-gold",
              )}
            >
              <span className="w-8 shrink-0 font-chalk text-chalk text-gold">{index + 1}</span>
              <span className="font-display text-h3 font-semibold md:text-h3-lg">
                {chapter.navLabel}
              </span>
            </a>
          ))}
        </nav>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {/* TODO(T-052): open the CV in the Document viewer instead of a new tab. */}
          <Button href={profile.cv.file} target="_blank" rel="noopener noreferrer" onClick={close}>
            View CV
          </Button>
          <Button href={profile.cv.file} download variant="outline" onClick={close}>
            <Download aria-hidden="true" className="h-4 w-4" />
            Download
          </Button>
        </div>

        <div aria-hidden="true" className="pointer-events-none mt-10 flex gap-6 opacity-70">
          <ChalkX size={36} rotate={-8} />
          <ChalkO size={36} rotate={6} />
          <ChalkX size={28} rotate={14} />
        </div>
      </div>
    </header>
  );
}
