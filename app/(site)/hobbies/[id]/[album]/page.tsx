import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTop } from "@/components/layout/PageTop";
import { albumHref, Albums, GalleryParts } from "@/components/rooms/Gallery";
import { rooms } from "@/content/rooms";
import { NONE, orNone, pageMeta } from "@/lib/pageMeta";

/** One album of the design gallery. */
type Props = { params: Promise<{ id: string; album: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return orNone(
    rooms.flatMap((room) =>
      (room.design?.albums ?? []).map((album) => ({ id: room.id, album: album.slug })),
    ),
    { id: NONE, album: NONE },
  );
}

async function find(params: Props["params"]) {
  const { id, album: slug } = await params;
  const room = rooms.find((entry) => entry.id === id);
  const album = room?.design?.albums.find((entry) => entry.slug === slug);
  return room && album ? { room, album } : null;
}

export async function generateMetadata({ params }: Props) {
  const found = await find(params);
  return found
    ? pageMeta(found.album.title, found.album.text, albumHref(found.room.id, found.album.slug))
    : {};
}

export default async function AlbumPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { room, album } = found;
  const others = room.design!.albums.filter((other) => other !== album);

  return (
    <>
      <PageTop
        title={album.title}
        intro={album.text}
        back={
          <Link
            href={`/hobbies/${room.id}/`}
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-on-board hover:text-white hover:underline"
          >
            <span aria-hidden="true">←</span> {room.title}
          </Link>
        }
      />
      <GalleryParts {...album} />
      {others.length > 0 ? (
        <div className="bg-tint pb-18">
          <Albums roomId={room.id} albums={others.slice(0, 3)} title="More albums" />
        </div>
      ) : null}
    </>
  );
}
