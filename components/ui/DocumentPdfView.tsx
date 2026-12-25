"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ZoomIn, ZoomOut } from "lucide-react";
import { DocumentError, DocumentLoading } from "./DocumentStates";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/cn";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

/**
 * PDF mode (T-051, CLAUDE.md section 7).
 *
 * `react-pdf` rather than an `<iframe>`, because inline PDFs are unreliable on phones: iOS Safari
 * shows only the first page and Android Chrome often renders nothing at all. Here every page is a
 * canvas in one vertical scroller, so a three-page CV reads the same everywhere.
 *
 * This file is only ever reached through the viewer's dynamic import, so pdf.js and its worker are
 * downloaded the first time someone opens a PDF, and never on the home page.
 */

// The worker and the standard fonts are copied into /public/pdfjs by scripts/copy-pdfjs-assets.mjs.
// Serving them from the site keeps the viewer working offline and off any CDN.
pdfjs.GlobalWorkerOptions.workerSrc = asset("/pdfjs/pdf.worker.min.mjs");

const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3] as const;
/** Zoom 1 *is* fit-to-width here, because the page is sized from the scroller (see `pageWidth`). */
const FIT_INDEX = ZOOM_STEPS.indexOf(1);
/** Breathing room so a page is not flush against the dialog edge at fit-to-width. */
const GUTTER = 32;

export type DocumentPdfViewProps = {
  file: string;
  title: string;
  downloadName?: string;
};

export default function DocumentPdfView({ file, title, downloadName }: DocumentPdfViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef(new Map<number, HTMLElement>());
  const [containerWidth, setContainerWidth] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomIndex, setZoomIndex] = useState(FIT_INDEX);
  const [failed, setFailed] = useState(false);

  const zoom = ZOOM_STEPS[zoomIndex];

  // Fit-to-width is the base: a page is as wide as the scroller, and zoom multiplies that. So the
  // document is readable on a 390px phone with no interaction at all.
  const pageWidth = containerWidth > 0 ? Math.max(240, containerWidth - GUTTER) * zoom : undefined;

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      if (width > 0) setContainerWidth(width);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // The page counter follows whichever page covers most of the scroller, which is what "which page
  // am I on" means when pages scroll continuously and two can be half visible at once.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root || numPages === 0) return;

    const ratios = new Map<number, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const page = Number((entry.target as HTMLElement).dataset.page);
          if (page) ratios.set(page, entry.intersectionRatio);
        }
        let best = 1;
        let bestRatio = -1;
        for (const [page, ratio] of ratios) {
          if (ratio > bestRatio) {
            best = page;
            bestRatio = ratio;
          }
        }
        if (bestRatio > 0) setCurrentPage(best);
      },
      { root, threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] },
    );

    for (const node of pageRefs.current.values()) observer.observe(node);
    return () => observer.disconnect();
  }, [numPages, pageWidth]);

  const registerPage = useCallback((page: number, node: HTMLElement | null) => {
    if (node) pageRefs.current.set(page, node);
    else pageRefs.current.delete(page);
  }, []);

  // react-pdf reloads the document whenever this object is a new reference, so it has to be stable.
  const options = useMemo(
    () => ({
      standardFontDataUrl: asset("/pdfjs/standard_fonts/"),
      cMapUrl: asset("/pdfjs/cmaps/"),
    }),
    [],
  );

  if (failed) {
    return (
      <div className="flex h-full items-center justify-center overflow-auto p-4">
        <DocumentError file={file} downloadName={downloadName} />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-2">
        <p className="text-ui font-semibold text-muted" aria-live="polite">
          {numPages > 0 ? (
            <>
              <span aria-hidden="true">
                {currentPage} / {numPages}
              </span>
              <span className="sr-only">
                Page {currentPage} of {numPages}
              </span>
            </>
          ) : (
            "…"
          )}
        </p>

        <div className="flex items-center gap-1">
          <ZoomButton
            label="Zoom out"
            disabled={zoomIndex === 0}
            onClick={() => setZoomIndex((value) => Math.max(0, value - 1))}
          >
            <ZoomOut aria-hidden="true" className="h-4 w-4" />
          </ZoomButton>

          {/* **The percentage is the reset**, and only while there is something to reset (T-160).
              This replaces a `Maximize2` button labelled "Fit to width": its icon is the universal
              full-screen mark, so it promised full screen, and its action was "set the zoom to
              100%", which at 100% — the state the viewer opens in — changed nothing at all. A
              control that cannot act is not rendered as a control, so there is no dead button and
              no greyed-out one sitting there on open either. Real full screen is in the viewer's
              header, where it covers images as well. */}
          {zoomIndex === FIT_INDEX ? (
            <span className="w-14 text-center text-ui font-semibold text-muted tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setZoomIndex(FIT_INDEX)}
              aria-label="Reset zoom to fit the width"
              title="Fit to width"
              className={cn(
                "w-14 rounded-(--radius-btn) border border-line py-1 text-center text-ui font-semibold tabular-nums",
                "transition-colors hover:border-gold",
              )}
            >
              {Math.round(zoom * 100)}%
            </button>
          )}

          <ZoomButton
            label="Zoom in"
            disabled={zoomIndex === ZOOM_STEPS.length - 1}
            onClick={() => setZoomIndex((value) => Math.min(ZOOM_STEPS.length - 1, value + 1))}
          >
            <ZoomIn aria-hidden="true" className="h-4 w-4" />
          </ZoomButton>
        </div>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto overscroll-contain p-4">
        <Document
          file={file}
          onLoadSuccess={({ numPages: pages }) => setNumPages(pages)}
          onLoadError={() => setFailed(true)}
          onSourceError={() => setFailed(true)}
          options={options}
          loading={<DocumentLoading />}
          error={<DocumentError file={file} downloadName={downloadName} />}
          className="flex flex-col items-center gap-4"
        >
          {Array.from({ length: numPages }, (_, index) => index + 1).map((page) => (
            <div
              key={page}
              data-page={page}
              ref={(node) => registerPage(page, node)}
              role="group"
              aria-label={`${title}, page ${page}`}
              className="shadow-sm"
            >
              <Page
                pageNumber={page}
                width={pageWidth}
                loading={<DocumentLoading label={`Loading page ${page}`} />}
                /* The whole document already shows one error state; a per-page one would stack. */
                error=""
                /* The text layer makes the CV selectable and searchable; the annotation layer keeps
                   its email and profile links clickable. */
                renderTextLayer
                renderAnnotationLayer
              />
            </div>
          ))}
        </Document>
      </div>
    </div>
  );
}

function ZoomButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-(--radius-btn) border border-line transition-colors",
        "hover:border-gold disabled:pointer-events-none disabled:opacity-40",
      )}
    >
      {children}
    </button>
  );
}
