import Image from "next/image";
import type { Section, SectionItem } from "@/content/sections";
import { isExternal } from "@/content/profile";
import { cn } from "@/lib/cn";

/**
 * A section written entirely in the editor: some text, and items as cards, a list or a gallery.
 * Every part is optional. On its own page the title is already in the band above, so `bare` drops it.
 */
export function CustomBlock({ section, bare = false }: { section: Section; bare?: boolean }) {
  const { board = false, body = [], items = [], layout = "cards" } = section;
  const quiet = board ? "text-on-board" : "text-muted";
  const frame = cn("overflow-hidden rounded-(--radius-card)", board ? "bg-white/10" : "bg-surface");

  return (
    <section
      id={section.id}
      aria-labelledby={bare ? undefined : `${section.id}-title`}
      aria-label={bare ? section.title : undefined}
      className={board ? "bg-foot text-white" : undefined}
    >
      <div className="stagger wrap py-[clamp(4rem,7vw,5.5rem)]">
        {bare ? null : (
          <div>
            <h2 id={`${section.id}-title`} className="font-display text-h2 font-bold">
              {section.title}
            </h2>
            {section.subtitle ? (
              <p className={cn("mt-3.5 max-w-155 text-lead", quiet)}>{section.subtitle}</p>
            ) : null}
          </div>
        )}

        {body.length > 0 ? (
          <div
            className={cn(
              "max-w-(--container-prose) space-y-4 text-h4 leading-[1.6]",
              !bare && "mt-7",
            )}
          >
            {body.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        ) : null}

        {items.length > 0 ? (
          <ul
            className={cn(
              "stagger grid gap-6",
              (!bare || body.length > 0) && "mt-8",
              layout === "list" ? "" : "sm:grid-cols-2 lg:grid-cols-3",
            )}
          >
            {items.map((item, index) => (
              <li
                key={index}
                className={cn(frame, layout === "list" && "flex flex-col sm:flex-row")}
              >
                {item.image ? (
                  <Image
                    src={item.image}
                    alt=""
                    width={800}
                    height={600}
                    className={cn(
                      "w-full object-cover",
                      layout === "list" ? "h-44 sm:h-auto sm:w-56 sm:shrink-0" : "aspect-[4/3]",
                    )}
                  />
                ) : null}
                <Item item={item} quiet={quiet} board={board} as={bare ? "h2" : "h3"} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

function Item({
  item,
  quiet,
  board,
  as: Title,
}: {
  item: SectionItem;
  quiet: string;
  board: boolean;
  as: "h2" | "h3";
}) {
  const external = item.url ? isExternal(item.url) : false;
  return (
    <div className="min-w-0 p-6 md:p-7">
      {item.meta ? <p className={cn("text-ui font-semibold", quiet)}>{item.meta}</p> : null}
      <Title className="font-display text-[1.25rem] leading-snug font-bold">{item.title}</Title>
      {item.text ? <p className={cn("mt-2 whitespace-pre-line", quiet)}>{item.text}</p> : null}
      {item.url ? (
        <a
          href={item.url}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className={cn(
            "mt-2 inline-flex min-h-11 items-center gap-2 font-bold hover:underline",
            board ? "text-gold" : "text-link",
          )}
        >
          {item.urlLabel || "Open"}
          <span aria-hidden="true" className="arrow">
            →
          </span>
          <span className="sr-only">: {item.title}</span>
        </a>
      ) : null}
    </div>
  );
}
