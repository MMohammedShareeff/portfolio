"use client";

import Image from "next/image";
import { Maximize2 } from "lucide-react";
import { ViewerLink } from "@/components/ui/ViewerLink";
import { designHashFor } from "@/lib/documents";
import type { Room } from "@/content/rooms";

/**
 * The Design room's twist (T-064, CLAUDE.md section 7): a masonry gallery of posters, interfaces,
 * edits and motion pieces.
 *
 * **The lightbox is the document viewer**, not a second one. CLAUDE.md's "where documents open
 * from" table already routes the design gallery to image mode with prev/next, so each piece is a
 * `ViewerLink` to its own hash and the viewer opens above the room panel. One zoom-and-pan
 * implementation, one set of keyboard shortcuts, one thing to maintain.
 *
 * Masonry is CSS columns, which is the one layout mode that packs by height without measuring
 * anything. The pieces keep their own aspect ratios, which is the point of a gallery of work.
 */
export function DesignRoom({ room }: { room: Room }) {
  const design = room.design;
  if (!design || design.pieces.length === 0) return null;

  const kinds = [...new Set(design.pieces.map((piece) => piece.kind))];

  return (
    <section className="mt-10">
      <p className="font-chalk text-chalk text-muted">the wall</p>
      <h3 className="font-display text-h2 font-bold md:text-h2-lg">Things I made</h3>
      <p className="mt-1 max-w-(--container-prose) text-body text-muted">
        {design.pieces.length} pieces, {kinds.join(", ").toLowerCase()}. Open one to see it full
        size.
      </p>

      <ul className="mt-4 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
        {design.pieces.map((piece) => (
          <li key={piece.file} className="break-inside-avoid">
            <ViewerLink
              hash={designHashFor(piece.file)}
              className="group relative block overflow-hidden rounded-(--radius-card) border border-line transition-colors hover:border-gold"
              aria-label={`View ${piece.title} full size`}
            >
              <Image
                src={piece.file}
                alt={`${piece.title}, ${piece.kind.toLowerCase()}`}
                width={1200}
                height={1500}
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 300px"
                className="h-auto w-full"
              />

              {/* The label sits over the image on a navy wash, so it reads on any piece. */}
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-navy/75 px-3 py-2 text-on-board">
                <span className="min-w-0">
                  <span className="block truncate text-ui font-semibold">{piece.title}</span>
                  <span className="block text-[11px] text-on-board/70">{piece.kind}</span>
                </span>
                <Maximize2
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                />
              </span>
            </ViewerLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
