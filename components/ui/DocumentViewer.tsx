"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Download, ExternalLink, ShieldCheck, X } from "lucide-react";
import { Button } from "./Button";
import { DocumentImageView } from "./DocumentImageView";
import { DocumentLoading } from "./DocumentStates";
import type { ViewerGallery } from "@/lib/documents";
import { useDialog } from "@/lib/useDialog";
import { cn } from "@/lib/cn";

/**
 * One viewer for the CV, certificates, moment photos and gallery images
 * (T-050 – T-053, CLAUDE.md section 7).
 *
 * It is a controlled component: the hash is the source of truth for which document is open, so
 * prev/next ask the caller to change the hash and the new index arrives back as a prop. That keeps
 * a shared link, the browser's Back button and the thumbnail strip telling the same story.
 *
 * react-pdf and the pdf.js worker are a large chunk, so the PDF mode is split out and only
 * requested when a PDF is actually opened. Opening a photo never loads it.
 */
const DocumentPdfView = dynamic(() => import("./DocumentPdfView"), {
  ssr: false,
  loading: () => <DocumentLoading label="Loading the PDF viewer" />,
});

export type DocumentViewerProps = {
  gallery: ViewerGallery;
  /** Asked to show a neighbouring document, by its hash. */
  onNavigate: (hash: string) => void;
  onClose: () => void;
};

export default function DocumentViewer({ gallery, onNavigate, onClose }: DocumentViewerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const { documents, index } = gallery;
  const doc = documents[index];
  const hasGallery = documents.length > 1;

  useDialog({ open: true, ref: panelRef, onClose });

  const go = useCallback(
    (step: number) => {
      if (documents.length < 2) return;
      // Wraps, so ← on the first document lands on the last rather than doing nothing.
      const next = (index + step + documents.length) % documents.length;
      onNavigate(documents[next].hash);
    },
    [documents, index, onNavigate],
  );

  // The arrow keys move through the gallery (CLAUDE.md section 7). Esc is handled by useDialog.
  useEffect(() => {
    if (!hasGallery) return;

    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      // Never steal an arrow key from a field, so a future search box inside the viewer still works.
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [go, hasGallery]);

  if (!doc) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center md:p-6">
      {/* A dimmed navy backdrop (CLAUDE.md section 7). It closes the viewer, and it is not a
          button, because the Close button in the header is the accessible way out. */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-navy/80 backdrop-blur-[2px]"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="document-viewer-title"
        tabIndex={-1}
        className={cn(
          "relative flex h-full w-full flex-col bg-page text-ink outline-none",
          "md:h-[90vh] md:max-w-[1100px] md:rounded-(--radius-card) md:border md:border-line md:shadow-lg",
        )}
      >
        <header className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 md:px-5">
          <div className="min-w-0 flex-1">
            <h2
              id="document-viewer-title"
              className="truncate font-display text-h3 font-semibold md:text-h3-lg"
            >
              {doc.title}
            </h2>
            {doc.meta ? <p className="mt-0.5 truncate text-ui text-muted">{doc.meta}</p> : null}
          </div>

          <div className="flex items-center gap-2">
            <Button href={doc.file} download={doc.downloadName ?? true} size="sm">
              <Download aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">Download</span>
              <span className="sr-only sm:hidden">Download</span>
            </Button>

            <Button
              href={doc.file}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              size="sm"
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
              <span className="hidden md:inline">Open in new tab</span>
              <span className="sr-only md:hidden">Open in new tab</span>
            </Button>

            {doc.credentialUrl ? (
              <Button
                href={doc.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                size="sm"
              >
                <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                <span className="hidden lg:inline">Verify credential ↗</span>
                <span className="sr-only lg:hidden">Verify credential, opens in a new tab</span>
              </Button>
            ) : null}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line transition-colors hover:border-gold hover:text-gold"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          {doc.kind === "pdf" ? (
            <DocumentPdfView
              key={doc.file}
              file={doc.file}
              title={doc.title}
              downloadName={doc.downloadName}
            />
          ) : (
            <DocumentImageView
              key={doc.file}
              file={doc.file}
              title={doc.title}
              downloadName={doc.downloadName}
              onPrevious={hasGallery ? () => go(-1) : undefined}
              onNext={hasGallery ? () => go(1) : undefined}
            />
          )}

          {hasGallery ? (
            <>
              <GalleryArrow side="left" onClick={() => go(-1)} />
              <GalleryArrow side="right" onClick={() => go(1)} />
            </>
          ) : null}
        </div>

        {hasGallery ? (
          <footer className="shrink-0 border-t border-line px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:px-5">
            <p className="text-center text-ui text-muted md:hidden" aria-hidden="true">
              {index + 1} of {documents.length} · swipe or use the arrows
            </p>
            {/* The thumbnail strip is desktop only (CLAUDE.md section 7); on a phone the swipe and
                the arrows do the same job without eating the height the document needs. */}
            <ul className="hidden items-center justify-center gap-2 md:flex">
              {documents.map((candidate, candidateIndex) => {
                const isCurrent = candidateIndex === index;
                return (
                  <li key={candidate.hash}>
                    <button
                      type="button"
                      onClick={() => onNavigate(candidate.hash)}
                      aria-current={isCurrent ? "true" : undefined}
                      title={candidate.title}
                      className={cn(
                        "block h-14 w-10 overflow-hidden rounded-md border bg-tint transition-colors",
                        isCurrent ? "border-gold" : "border-line hover:border-gold",
                      )}
                    >
                      {/* A plain img, not next/image: these are already small thumbnails and the
                          strip is inside a dialog that is only ever opened on purpose. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={candidate.thumb ?? candidate.file}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="sr-only">{candidate.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </footer>
        ) : null}
      </div>
    </div>
  );
}

function GalleryArrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous document" : "Next document"}
      className={cn(
        "absolute top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full",
        "border border-line bg-surface/90 text-ink transition-colors hover:border-gold hover:text-gold",
        side === "left" ? "left-2 md:left-3" : "right-2 md:right-3",
      )}
    >
      <Icon aria-hidden="true" className="h-5 w-5" />
    </button>
  );
}
