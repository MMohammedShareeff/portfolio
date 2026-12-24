"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/Button";
import { ViewerButton } from "@/components/ui/ViewerLink";
import { ChalkX } from "@/components/chalk/ChalkX";
import { ChalkO } from "@/components/chalk/ChalkO";
import { chapters } from "@/content/chapters";
import { profile } from "@/content/profile";
import { useActiveChapter } from "@/lib/useActiveChapter";
import { useDialog } from "@/lib/useDialog";
import { scrollToChapter } from "@/lib/scrollToChapter";
import { cn } from "@/lib/cn";

export function Nav() {
  // Beyond eight names the bar has no room for them, so the menu takes over at every width.
  const inline = chapters.length <= 8;
  const [open, setOpen] = useState(false);
  const chapterIds = useMemo(() => chapters.map((chapter) => chapter.id), []);
  const activeId = useActiveChapter(chapterIds);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // The menu is a dialog like any other, so it uses the shared hook rather than its own copy of
  // focus trapping, Esc, the scroll lock and the focus return (T-100, which the T-050 note
  // anticipated). It also inherits what the copy did not have: the page behind it goes `inert`,
  // and a dialog opened on top of it — the CV viewer, from the "View CV" pill — owns the keyboard
  // until it closes. The hook returns focus to whatever was focused when it opened, which is the
  // hamburger, so the menu no longer keeps a ref to it.
  useDialog({ open, ref: panelRef, onClose: close });

  return (
    <header className="sticky top-0 z-50 bg-board pt-[env(safe-area-inset-top)] text-on-board">
      {/* The first focusable thing on the page, so a keyboard user can get past a sticky bar of
          eight chapter links and the CV controls in one key (WCAG 2.4.1, T-100). Invisible until
          it is focused, then a gold pill over the board band. */}
      <a
        href="#main"
        className="sr-only font-semibold focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-on-gold"
      >
        Skip to content
      </a>

      <div className="mx-auto flex max-w-(--container-content) items-center justify-between gap-4 px-4 py-3">
        <a href="#top" className="flex shrink-0 items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed border-gold font-display text-sm font-bold">
            {profile.initials}
          </span>
          <span className="font-display text-base font-bold">{profile.name}</span>
        </a>

        <nav aria-label="Chapters" className={cn("hidden items-center gap-4", inline && "xl:flex")}>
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
                  "nav-link text-ui font-semibold whitespace-nowrap transition-colors hover:text-gold",
                  isActive && "text-gold",
                )}
              >
                {chapter.nav}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle className="border-on-board/40" />

          {/* Opens the CV in the document viewer, which has its own Download button
              (CLAUDE.md section 7). The icon button next to it still downloads directly. */}
          <ViewerButton hash="#cv" size="sm" className="hidden sm:inline-flex">
            View CV
          </ViewerButton>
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
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="chapter-menu"
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-full border border-on-board/40 transition-colors hover:border-gold",
              inline && "xl:hidden",
            )}
          >
            <Menu aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* The reading-progress line (T-150), 2px on the nav's bottom edge. It replaced the seven
          half-viewport connectors, carrying the same "how far am I" in no vertical space at all.
          Decorative to assistive technology: a screen reader already knows the document position. */}
      <div aria-hidden="true" className="h-0.5 w-full bg-on-board/15">
        <div className="scroll-progress h-full w-full bg-gold" />
      </div>

      <div
        id="chapter-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        // Focused by `useDialog` when it opens, so the dialog is announced before its first link.
        tabIndex={-1}
        className={cn(
          "fixed inset-0 z-50 overflow-y-auto bg-board px-6 py-6 text-on-board",
          inline && "xl:hidden",
          "pt-[max(1.5rem,env(safe-area-inset-top))]",
        )}
      >
        <div className="flex items-center justify-between">
          <span className="font-display text-base font-bold">{profile.name}</span>
          <button
            type="button"
            onClick={close}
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
                {chapter.nav}
              </span>
            </a>
          ))}
        </nav>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {/* The viewer is a dialog of its own, so the menu closes behind it. */}
          <ViewerButton hash="#cv" onClick={close}>
            View CV
          </ViewerButton>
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
