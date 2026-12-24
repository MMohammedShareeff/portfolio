import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { Chapter, SectionItem } from "@/content/chapters";
import { isExternal } from "@/content/profile";
import { cn } from "@/lib/cn";

/**
 * A section written entirely in the editor: some text, and items shown as cards, a list or a
 * gallery. Every part is optional, so a title and one paragraph is already a finished section.
 */
export default function CustomSection({ chapter }: { chapter: Chapter }) {
  const { board = false, body = [], items = [], layout = "cards" } = chapter;
  const muted = board ? "text-on-board/80" : "text-muted";
  const frame = cn(
    "card-lift relative overflow-hidden rounded-(--radius-card) border",
    board ? "border-on-board/25" : "border-line bg-surface",
  );

  return (
    <div className="stagger mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader
        id={`${chapter.id}-heading`}
        label={chapter.label}
        title={chapter.title}
        subtitle={chapter.subtitle}
        onBoard={board}
      />

      {body.length > 0 ? (
        <div className="stagger mt-8 space-y-4">
          {body.map((paragraph, index) => (
            <p key={index} className="max-w-(--container-prose) text-body md:text-body-lg">
              {paragraph}
            </p>
          ))}
        </div>
      ) : null}

      {items.length > 0 && layout === "list" ? (
        <ul className="stagger mt-8 flex flex-col gap-3">
          {items.map((item, index) => (
            <li key={index} className={cn(frame, "flex flex-col gap-4 p-5 sm:flex-row")}>
              {item.image ? (
                <Image
                  src={item.image}
                  alt=""
                  width={320}
                  height={200}
                  className="h-40 w-full shrink-0 rounded-lg bg-tint object-cover sm:h-24 sm:w-36"
                />
              ) : null}
              <ItemText item={item} muted={muted} />
            </li>
          ))}
        </ul>
      ) : null}

      {items.length > 0 && layout !== "list" ? (
        <ul className="stagger mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <li key={index} className={cn(frame, "flex flex-col")}>
              {item.image ? (
                <Image
                  src={item.image}
                  alt={layout === "gallery" ? item.title : ""}
                  width={800}
                  height={600}
                  className={cn(
                    "w-full bg-tint object-cover",
                    layout === "gallery" ? "aspect-[4/3]" : "h-44",
                  )}
                />
              ) : null}
              <div className="p-5">
                <ItemText item={item} muted={muted} />
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function ItemText({ item, muted }: { item: SectionItem; muted: string }) {
  return (
    <div className="min-w-0">
      {item.meta ? <p className={cn("text-ui font-semibold", muted)}>{item.meta}</p> : null}
      <h3 className="font-display text-h3 font-semibold md:text-h3-lg">{item.title}</h3>
      {item.text ? (
        <p className={cn("mt-2 text-body whitespace-pre-line", muted)}>{item.text}</p>
      ) : null}
      {item.url ? (
        <a
          href={item.url}
          target={isExternal(item.url) ? "_blank" : undefined}
          rel={isExternal(item.url) ? "noopener noreferrer" : undefined}
          className="mt-3 inline-flex items-center gap-1 text-ui font-semibold hover:underline"
        >
          {item.urlLabel || "Open"}
          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
          <span className="sr-only">: {item.title}</span>
        </a>
      ) : null}
    </div>
  );
}
