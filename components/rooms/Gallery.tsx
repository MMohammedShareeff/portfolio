import Image from "next/image";
import Link from "next/link";
import { FileText, FolderOpen } from "lucide-react";
import { VideoGrid } from "@/components/ui/VideoGrid";
import type { Album, Gallery } from "@/content/rooms";
import { designHashFor, isPdf } from "@/lib/documents";

export const albumHref = (roomId: string, slug: string) => `/hobbies/${roomId}/${slug}/`;

const count = (n: number, one: string) => (n > 0 ? [`${n} ${one}${n === 1 ? "" : "s"}`] : []);

/** The albums, each a cover, a name and what is inside. */
export function Albums({
  roomId,
  albums,
  title = "Albums",
}: {
  roomId: string;
  albums: Album[];
  title?: string;
}) {
  return (
    <section aria-labelledby="albums" className="wrap pt-18">
      <h2 id="albums" className="font-display text-h2 font-bold">
        {title}
      </h2>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {albums.map((album) => (
          <li key={album.slug}>
            <Link
              href={albumHref(roomId, album.slug)}
              className="lift flex h-full flex-col overflow-hidden rounded-(--radius-card) bg-surface"
            >
              {album.cover ? (
                <Image
                  src={album.cover}
                  alt=""
                  width={800}
                  height={600}
                  className="aspect-[4/3] w-full object-cover object-top"
                />
              ) : (
                <span className="flex aspect-[4/3] items-center justify-center bg-board text-gold">
                  <FolderOpen aria-hidden="true" className="h-14 w-14" strokeWidth={1.5} />
                </span>
              )}
              <span className="block px-6 py-5">
                <span dir="auto" className="block text-left font-display text-[1.25rem] font-bold">
                  {album.title}
                </span>
                <span className="mt-1 block text-ui text-muted">
                  {[
                    ...count(album.pieces.length, "picture"),
                    ...count(album.videos.length, "video"),
                    ...count(album.files.length, "file"),
                  ].join(", ") || "Coming soon"}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The videos, pictures and files of the whole gallery or of one album. */
export function GalleryParts({ videos, pieces, files }: Gallery) {
  return (
    <>
      {videos.length > 0 ? (
        <section aria-labelledby="videos" className="wrap py-18">
          <h2 id="videos" className="font-display text-h2 font-bold">
            Videos
          </h2>
          <VideoGrid videos={videos} />
        </section>
      ) : null}
      {pieces.length > 0 ? <Pictures pieces={pieces} /> : null}
      {files.length > 0 ? <Files files={files} /> : null}
    </>
  );
}

function Pictures({ pieces }: Pick<Gallery, "pieces">) {
  return (
    <section aria-labelledby="gallery" className="wrap py-18">
      <h2 id="gallery" className="font-display text-h2 font-bold">
        Pictures
      </h2>
      <ul className="mt-8 gap-6 sm:columns-2 lg:columns-3">
        {pieces.map((piece) => (
          <li key={piece.file} className="mb-6 break-inside-avoid">
            <a
              href={designHashFor(piece.file)}
              className="lift block overflow-hidden rounded-(--radius-card) bg-surface"
            >
              <Image
                src={piece.file}
                alt={`${piece.title || "Design"}, open full size`}
                width={1200}
                height={1500}
                className="h-auto w-full"
              />
              {piece.title ? (
                <span className="block px-5 py-4">
                  <span dir="auto" className="block text-left font-bold">
                    {piece.title}
                  </span>
                  <span className="text-ui text-muted">{piece.kind}</span>
                </span>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Presentations and other documents. A PDF opens in the viewer; anything else is a download. */
function Files({ files }: Pick<Gallery, "files">) {
  return (
    <section aria-labelledby="files" className="wrap py-18">
      <h2 id="files" className="font-display text-h2 font-bold">
        Files
      </h2>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {files.map((entry) => {
          const pdf = isPdf(entry.file);
          const type = entry.file.slice(entry.file.lastIndexOf(".") + 1).toUpperCase();
          return (
            <li key={entry.file}>
              <a
                href={pdf ? designHashFor(entry.file) : entry.file}
                download={pdf ? undefined : ""}
                className="lift flex h-full flex-col overflow-hidden rounded-(--radius-card) bg-surface"
              >
                {entry.cover ? (
                  <Image
                    src={entry.cover}
                    alt=""
                    width={800}
                    height={600}
                    className="aspect-[4/3] w-full object-cover object-top"
                  />
                ) : (
                  <span className="flex aspect-[4/3] items-center justify-center bg-board text-gold">
                    <FileText aria-hidden="true" className="h-14 w-14" strokeWidth={1.5} />
                  </span>
                )}
                <span className="flex flex-1 flex-col px-5 py-4">
                  <span dir="auto" className="text-left font-bold">
                    {entry.title}
                  </span>
                  <span className="text-ui text-muted">
                    {[entry.kind, type].filter(Boolean).join(", ")}
                  </span>
                  <span className="mt-auto pt-3 font-bold text-link">
                    {pdf ? "Open" : "Download"}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
