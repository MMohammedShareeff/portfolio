"use client";

import { useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useDialog } from "@/lib/useDialog";
import { cn } from "@/lib/cn";

/**
 * The overlay panel shell (T-060, CLAUDE.md decision D2).
 *
 * **A full-height drawer down the right edge on desktop, a full-screen sheet on mobile.** Both are
 * the same dialog, and only the geometry and the direction it arrives from change, so there is one
 * component rather than two that can drift apart.
 *
 * It is a real dialog: focus moves in, Tab cycles inside it, Esc closes it, the page behind stops
 * scrolling, and focus returns to the trigger. All of that lives in `lib/useDialog.ts`, which the
 * document viewer uses too, and which knows how to handle one of these opening on top of another.
 *
 * **Stacking:** the drawer sits at `z-55`, below the document viewer's `z-60`, because a project
 * panel's gallery opens the viewer over the top of it. Keep that order.
 *
 * The slide is CSS, not Framer Motion: it is a one-shot entrance with no state to track, and the
 * global reduced-motion block already collapses it to nothing (CLAUDE.md section 9).
 */
export type DrawerProps = {
  /** Caveat eyebrow above the title, e.g. "match report". */
  label?: string;
  title: string;
  /** A line under the title: type, date, stack, whatever the panel needs. */
  meta?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Pinned to the bottom, outside the scrolling area. "Next project →" lives here. */
  footer?: ReactNode;
  /** `wide` for a case study with a gallery; the default suits a reading column. */
  size?: "default" | "wide";
};

export function Drawer({
  label,
  title,
  meta,
  onClose,
  children,
  footer,
  size = "default",
}: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useDialog({ open: true, ref: panelRef, onClose });

  return (
    <div className="fixed inset-0 z-[55]">
      {/* The dimmed navy backdrop closes the panel. It is not a button: the Close button in the
          header is the accessible way out, and this is a convenience for pointers. */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-navy/80 motion-safe:animate-[fade-in_0.2s_ease-out_both]"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        tabIndex={-1}
        className={cn(
          "absolute inset-0 flex flex-col bg-page text-ink outline-none",
          "md:inset-y-0 md:right-0 md:left-auto md:w-full md:border-l md:border-line md:shadow-lg",
          size === "wide" ? "md:max-w-[56rem]" : "md:max-w-[44rem]",
          // Up from the bottom as a sheet, in from the right as a drawer.
          "motion-safe:animate-[sheet-in_0.28s_ease-out_both]",
          "md:motion-safe:animate-[drawer-in_0.28s_ease-out_both]",
        )}
      >
        <header className="sticky top-0 z-10 flex shrink-0 items-start gap-4 border-b border-line bg-page/95 px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 backdrop-blur md:px-6">
          <div className="min-w-0 flex-1">
            {label ? <p className="font-chalk text-chalk text-muted">{label}</p> : null}
            <h2
              id="drawer-title"
              className="font-display text-h2 font-bold text-balance md:text-h2-lg"
            >
              {title}
            </h2>
            {meta ? <div className="mt-1.5 text-ui text-muted">{meta}</div> : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line transition-colors hover:border-gold hover:text-gold"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 md:px-6 md:py-8">
          {children}
        </div>

        {footer ? (
          <footer className="shrink-0 border-t border-line bg-page px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  );
}
