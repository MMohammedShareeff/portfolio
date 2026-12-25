import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTop } from "@/components/layout/PageTop";
import { PostCard, postDate } from "@/components/posts/PostCard";
import { posts, PROBLEM_SOLVING, roomName } from "@/content/posts";
import { rooms } from "@/content/rooms";
import { NONE, orNone, pageMeta } from "@/lib/pageMeta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return orNone(
    posts.map(({ slug }) => ({ slug })),
    { slug: NONE },
  );
}

const find = (slug: string) => posts.find((post) => post.slug === slug);

export async function generateMetadata({ params }: Props) {
  const post = find((await params).slug);
  return post ? pageMeta(post.title, post.excerpt, `/posts/${post.slug}/`) : {};
}

export default async function PostPage({ params }: Props) {
  const post = find((await params).slug);
  if (!post) notFound();

  const home =
    post.room === PROBLEM_SOLVING
      ? "/problem-solving/"
      : rooms.some((room) => room.id === post.room)
        ? `/hobbies/${post.room}/`
        : "/posts/";
  const more = posts.filter((other) => other !== post && other.room === post.room).slice(0, 3);

  return (
    <article>
      <PageTop
        title={post.title}
        intro={post.excerpt}
        back={
          <Link
            href={home}
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-on-board hover:text-white hover:underline"
          >
            <span aria-hidden="true">←</span>{" "}
            {home === "/posts/" ? "All posts" : roomName(post.room)}
          </Link>
        }
      />
      <div className="wrap py-16">
        <div className="mx-auto max-w-(--container-prose)">
          <p className="font-semibold text-link">
            {post.tag}, <time dateTime={post.date}>{postDate(post.date)}</time>
          </p>
          {post.cover ? (
            <Image
              src={post.cover}
              alt=""
              width={1200}
              height={700}
              className="mt-6 aspect-[12/7] w-full rounded-(--radius-card) object-cover"
            />
          ) : null}
          <div className="mt-6 space-y-5 text-[1.125rem] leading-[1.75]">
            {post.body.map((paragraph, index) => (
              <p key={index} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>
      {more.length > 0 ? (
        <section aria-labelledby="more" className="bg-tint">
          <div className="wrap py-18">
            <h2 id="more" className="font-display text-h3 font-bold">
              More from {roomName(post.room)}
            </h2>
            <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((other) => (
                <li key={other.slug}>
                  <PostCard post={other} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </article>
  );
}
