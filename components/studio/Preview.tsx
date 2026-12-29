"use client";

import Image from "next/image";
import { MomentCard } from "@/components/about/MomentCard";
import { PostCard } from "@/components/posts/PostCard";
import { ProjectRow } from "@/components/projects/ProjectCards";
import { CustomBlock } from "@/components/ui/CustomBlock";
import type { Moment } from "@/content/moments";
import type { Post } from "@/content/posts";
import type { Project } from "@/content/projects";
import type { Section } from "@/content/sections";
import type { Json } from "@/lib/studio/validate";
import { useUploads } from "./uploads";

type Record_ = Record<string, Json>;

const text = (value: Json | undefined, fallback = "") =>
  typeof value === "string" && value ? value : fallback;
const list = <T,>(value: Json | undefined) => (Array.isArray(value) ? value : []) as T[];
const validDate = (value: Json | undefined) =>
  Number.isNaN(Date.parse(text(value))) ? new Date().toISOString().slice(0, 10) : text(value);

/**
 * The record as the site will draw it, made with the site's own components, so it cannot promise
 * something the page does not deliver. A half-written record is filled in just enough to be drawn.
 */
export function Preview({ collection, record }: { collection: string; record: Record_ }) {
  const drawing = <Drawing collection={collection} record={record} />;
  if (!PREVIEWED.includes(collection)) return null;
  if (collection === "sections" && record.kind !== "custom") return null;

  return (
    <section aria-labelledby="preview-title">
      <h3 id="preview-title" className="font-bold">
        How it will look
      </h3>
      {/* `inert`: it is a picture of the page, and following a link in it would leave the editor. */}
      <div inert className="mt-3 overflow-hidden rounded-(--radius-card)">
        {drawing}
      </div>
    </section>
  );
}

const PREVIEWED = ["projects", "posts", "moments", "sections", "profile"];

function Drawing({ collection, record }: { collection: string; record: Record_ }) {
  const { preview } = useUploads();
  const picture = (value: Json | undefined) => (text(value) ? preview(text(value)) : undefined);

  if (collection === "projects") {
    const project: Project = {
      slug: "preview",
      title: text(record.title, "Your project"),
      type: text(record.type, "Project"),
      summary: text(record.summary, "One line about it."),
      stack: list<string>(record.stack),
      timeline: text(record.timeline),
      cover: picture(record.cover),
      results: list<{ label: string; value: string }>(record.results).filter(
        (entry) => entry.value,
      ),
      problem: list(record.problem),
      plan: list(record.plan),
      plays: list(record.plays),
      learned: [],
      gallery: [],
      videos: [],
    };
    return <ProjectRow project={project} preview />;
  }

  if (collection === "posts") {
    const post: Post = {
      slug: "preview",
      title: text(record.title, "Your post"),
      room: "",
      tag: text(record.tag, "Tag"),
      date: validDate(record.date),
      excerpt: text(record.excerpt, "One line about it."),
      cover: picture(record.cover),
      body: [],
    };
    return (
      <div className="max-w-96 bg-tint p-5">
        <PostCard post={post} />
      </div>
    );
  }

  if (collection === "moments") {
    const certificate = record.certificate as Record_ | undefined;
    const moment: Moment = {
      id: "preview",
      type: text(record.type, "Certificate") as Moment["type"],
      title: text(record.title, "Your certificate"),
      org: text(record.org, "Who gave it"),
      date: validDate(record.date),
      photo: picture(record.photo),
      certificate:
        certificate && text(certificate.file)
          ? {
              file: preview(text(certificate.file)),
              kind: certificate.kind === "image" ? "image" : "pdf",
              thumb: picture(certificate.thumb),
            }
          : undefined,
      credentialUrl: text(record.credentialUrl) || undefined,
      moment: text(record.moment) || undefined,
      memory: text(record.memory) || undefined,
      skills: list<string>(record.skills),
    };
    return (
      <div className="max-w-96 bg-tint p-5">
        <MomentCard moment={moment} />
      </div>
    );
  }

  if (collection === "sections") {
    const section = {
      ...record,
      id: "preview",
      kind: "custom",
      title: text(record.title, "Your section"),
      items: list<Record_>(record.items).map((item) => ({ ...item, image: picture(item.image) })),
    } as unknown as Section;
    return (
      <div className="bg-page">
        <CustomBlock section={section} />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-6 bg-board p-7 text-white">
      <div className="min-w-0 flex-[1_1_16rem]">
        <p className="font-display text-[2rem] leading-tight font-bold">{text(record.name)}</p>
        <p className="mt-1 font-display text-h4 font-semibold text-gold">{text(record.title)}</p>
        <p className="mt-2.5 text-on-board">{text(record.tagline)}</p>
      </div>
      {picture(record.photo) ? (
        <Image
          src={picture(record.photo)!}
          alt=""
          width={240}
          height={240}
          className="h-28 w-28 rounded-full border-4 border-gold bg-white object-cover object-top"
        />
      ) : null}
    </div>
  );
}
