import { moments } from "@/content/moments";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { rooms, type DesignFile, type DesignPiece } from "@/content/rooms";
import type { HashRoute } from "./useHashRoute";

/**
 * Every document the viewer can open, built from content (T-053, CLAUDE.md section 7).
 *
 * The viewer is a gallery, so each trigger resolves to a *list* plus the index to start at:
 *
 *   #cv            the CV on its own
 *   #cert-{id}     that certificate, prev/next through all certificates
 *   #photo-{id}    that moment's photo, prev/next through the moment photos
 *
 * This is plain data derived from `/content`, so it is safe in a server or a client component.
 */
export type DocumentKind = "pdf" | "image";

export type ViewerDocument = {
  /** Matches the hash that opens it, so prev/next can keep the address bar honest. */
  hash: string;
  kind: DocumentKind;
  title: string;
  /** Header meta line, e.g. "Certificate · Certifying body · June 2025". */
  meta?: string;
  /** The full-size file, fetched only when the viewer opens it. */
  file: string;
  /** Small preview for the thumbnail strip. Falls back to the file for images. */
  thumb?: string;
  credentialUrl?: string;
  /** File name the Download button suggests. */
  downloadName?: string;
};

export type ViewerGallery = {
  /** Identifies the gallery, so the viewer knows when the list itself changed. */
  id: string;
  documents: ViewerDocument[];
  index: number;
};

function monthYear(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/** Keeps the downloaded file name readable instead of "download". */
function fileNameFor(title: string, file: string): string {
  const extension = file.includes(".") ? file.slice(file.lastIndexOf(".")) : "";
  const stem = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${stem || "document"}${extension}`;
}

export const cvDocument: ViewerDocument = {
  hash: "#cv",
  kind: "pdf",
  title: `${profile.name} · Curriculum vitae`,
  meta: `CV · updated ${monthYear(`${profile.cv.updated}-01`)}`,
  file: profile.cv.file,
  thumb: profile.cv.thumb,
  downloadName: profile.cv.file.split("/").pop(),
};

export const certificateDocuments: ViewerDocument[] = moments
  .filter((moment) => moment.certificate)
  .map((moment) => {
    const certificate = moment.certificate!;
    return {
      hash: `#cert-${moment.id}`,
      kind: certificate.kind,
      title: moment.title,
      meta: [moment.type, moment.org, monthYear(moment.date)].filter(Boolean).join(" · "),
      file: certificate.file,
      thumb: certificate.thumb,
      credentialUrl: moment.credentialUrl,
      downloadName: fileNameFor(moment.title, certificate.file),
    };
  });

export const momentPhotoDocuments: ViewerDocument[] = moments
  .filter((moment) => moment.photo)
  .map((moment) => ({
    hash: `#photo-${moment.id}`,
    kind: "image",
    title: moment.title,
    meta: [moment.type, moment.org, monthYear(moment.date)].filter(Boolean).join(" · "),
    file: moment.photo!,
    thumb: moment.photo,
    credentialUrl: moment.credentialUrl,
    downloadName: fileNameFor(moment.title, moment.photo!),
  }));

/**
 * A project's images, opened from its case study panel (T-061): the cover first, then the gallery.
 *
 * The hash of the first image is `#photo-{slug}` and the rest are `#photo-{slug}-{n}`, so every
 * image in a case study is linkable on its own.
 */
export function projectGallery(slug: string): ViewerDocument[] {
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) return [];

  // The cover is often also the first gallery entry, so duplicates are dropped rather than shown
  // twice in the thumbnail strip.
  const files = [project.cover, ...project.gallery].filter(
    (file, index, all): file is string => Boolean(file) && all.indexOf(file) === index,
  );

  return files.map((file, index) => ({
    hash: index === 0 ? `#photo-${project.slug}` : `#photo-${project.slug}-${index}`,
    kind: "image" as const,
    title: files.length > 1 ? `${project.title} (${index + 1} of ${files.length})` : project.title,
    meta: [project.type, project.summary].filter(Boolean).join(" · "),
    file,
    thumb: file,
    downloadName: fileNameFor(project.title, file),
  }));
}

/** The file name without its folder or extension: what a design piece's hash is built from. */
function stem(file: string): string {
  const name = file.split("/").pop() ?? file;
  return name.includes(".") ? name.slice(0, name.lastIndexOf(".")) : name;
}

/** The hash that opens one design piece in the viewer. Used by the Design room's gallery. */
export function designHashFor(file: string): string {
  return `#photo-design-${stem(file)}`;
}

/**
 * The Design room's gallery (T-064). CLAUDE.md's "where documents open from" table routes it to the
 * same viewer in image mode, so the room needs no lightbox of its own.
 */
const pictureDocuments = (pieces: DesignPiece[], fallback: string): ViewerDocument[] =>
  pieces.map((piece) => ({
    hash: designHashFor(piece.file),
    kind: "image",
    title: piece.title || fallback,
    meta: piece.kind,
    file: piece.file,
    thumb: piece.file,
    downloadName: fileNameFor(piece.title || fallback, piece.file),
  }));

export const isPdf = (file: string) => file.toLowerCase().endsWith(".pdf");

/** Files that are not PDFs have no viewer, so they are plain downloads. */
const pdfDocuments = (files: DesignFile[]): ViewerDocument[] =>
  files
    .filter((entry) => isPdf(entry.file))
    .map((entry) => ({
      hash: designHashFor(entry.file),
      kind: "pdf",
      title: entry.title,
      meta: entry.kind || "PDF",
      file: entry.file,
      thumb: entry.cover,
      downloadName: fileNameFor(entry.title, entry.file),
    }));

/** One list per place, so the arrows stay inside the album that was opened. */
const designGalleries = rooms.flatMap(({ design }) =>
  design
    ? [
        pictureDocuments(design.pieces, "Design"),
        pdfDocuments(design.files),
        ...design.albums.flatMap((album) => [
          pictureDocuments(album.pieces, album.title),
          pdfDocuments(album.files),
        ]),
      ]
    : [],
);

/**
 * Resolves a `#photo-…` id that belongs to a project, which is either `{slug}` or `{slug}-{n}`.
 *
 * A slug can itself contain hyphens, so the trailing number is only treated as an index when the
 * part before it is a real project. `matchday-stats` and `matchday-stats-1` both work.
 */
function projectPhoto(id: string): ViewerGallery | null {
  const direct = projects.find((project) => project.slug === id);
  if (direct) {
    const documents = projectGallery(direct.slug);
    return documents.length === 0 ? null : { id: `project-${direct.slug}`, documents, index: 0 };
  }

  const match = /^(.*)-(\d+)$/.exec(id);
  if (!match) return null;

  const documents = projectGallery(match[1]);
  const index = Number(match[2]);
  if (documents.length === 0 || index < 0 || index >= documents.length) return null;

  return { id: `project-${match[1]}`, documents, index };
}

/**
 * Turns a viewer hash into the gallery to show, or null when the hash is not a document.
 *
 * A certificate or photo id that does not exist resolves to null rather than an empty viewer, so a
 * stale link scrolls the page instead of opening an empty dialog.
 */
export function galleryForRoute(route: HashRoute): ViewerGallery | null {
  switch (route.kind) {
    case "cv":
      return { id: "cv", documents: [cvDocument], index: 0 };
    case "certificate": {
      const index = certificateDocuments.findIndex((doc) => doc.hash === `#cert-${route.id}`);
      return index === -1 ? null : { id: "certificates", documents: certificateDocuments, index };
    }
    case "photo": {
      const hash = `#photo-${route.id}`;

      const moment = momentPhotoDocuments.findIndex((doc) => doc.hash === hash);
      if (moment !== -1) {
        return { id: "moment-photos", documents: momentPhotoDocuments, index: moment };
      }

      for (const [place, documents] of designGalleries.entries()) {
        const index = documents.findIndex((doc) => doc.hash === hash);
        if (index !== -1) return { id: `design-${place}`, documents, index };
      }

      return projectPhoto(route.id);
    }
    default:
      return null;
  }
}
