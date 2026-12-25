import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTop } from "@/components/layout/PageTop";
import { PostCard } from "@/components/posts/PostCard";
import { RoomExtras } from "@/components/rooms/RoomExtras";
import { RoomTile } from "@/components/rooms/RoomTile";
import { postsByRoom } from "@/content/posts";
import { rooms } from "@/content/rooms";
import { NONE, orNone, pageMeta } from "@/lib/pageMeta";
import { readStats } from "@/lib/stats/read";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return orNone(
    rooms.map(({ id }) => ({ id })),
    { id: NONE },
  );
}

const find = (id: string) => rooms.find((room) => room.id === id);

export async function generateMetadata({ params }: Props) {
  const room = find((await params).id);
  return room ? pageMeta(room.title, room.intro, `/hobbies/${room.id}/`) : {};
}

export default async function HobbyPage({ params }: Props) {
  const room = find((await params).id);
  if (!room) notFound();

  const posts = postsByRoom(room.id);
  const others = rooms.filter((other) => other !== room);

  return (
    <>
      <PageTop
        title={room.title}
        intro={room.intro}
        back={
          <Link
            href="/about/"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-on-board hover:text-white hover:underline"
          >
            <span aria-hidden="true">←</span> About me
          </Link>
        }
      />

      {room.keyStat ? (
        <section aria-label={room.keyStat.label} className="bg-band">
          <p className="wrap flex flex-wrap items-baseline gap-x-5 gap-y-1 py-9">
            <span className="font-display text-[clamp(2.75rem,5vw,4rem)] leading-none font-bold text-band-strong">
              {room.keyStat.value}
            </span>
            <span className="text-h4 font-semibold text-band-ink">{room.keyStat.label}</span>
          </p>
        </section>
      ) : null}

      <RoomExtras room={room} />

      {room.featured ? (
        <section className="bg-tint">
          <div className="wrap py-18">
            <h2 className="font-display text-h2 font-bold">{room.featured.title}</h2>
            <p className="mt-4 max-w-(--container-prose) text-lead">{room.featured.text}</p>
          </div>
        </section>
      ) : null}

      {posts.length > 0 ? (
        <section aria-labelledby="posts" className="wrap py-18">
          <h2 id="posts" className="font-display text-h2 font-bold">
            Posts
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li key={post.slug}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {others.length > 0 ? (
        <section aria-labelledby="others" className="wrap py-18">
          <h2 id="others" className="font-display text-h3 font-bold">
            Also off the pitch
          </h2>
          <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
            {others.map((other) => (
              <li key={other.id}>
                <RoomTile
                  room={other}
                  index={rooms.indexOf(other)}
                  chess={readStats("chesscom").rating}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
