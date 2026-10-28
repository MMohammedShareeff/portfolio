import Image from "next/image";
import { Search } from "lucide-react";
import { Badge } from "./Badge";
import { ViewerLink } from "./ViewerLink";
import { Chip } from "./Chip";
import type { Moment } from "@/content/moments";

/**
 * One moment (CLAUDE.md section 7).
 *
 * The photo of the moment comes first, with the certificate pinned into a corner as a polaroid
 * rotated -6 degrees. The polaroid straightens, grows slightly and shows a "View" label on hover.
 *
 * The polaroid, the photo and "View certificate" all open the document viewer (T-053). They are
 * links to its hash rather than buttons, so they can be opened in a new tab or copied, and so Back
 * closes the viewer. Hovering one prefetches the viewer's chunk.
 */
export function MomentCard({ moment }: { moment: Moment }) {
  const date = new Date(moment.date).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

  return (
    <article className="group/card relative flex flex-col rounded-(--radius-card) border border-line bg-surface p-5 transition-[transform,border-color] hover:border-gold motion-safe:duration-200 motion-safe:hover:-translate-y-[3px]">
      <div className="relative">
        {/* Opens the photo full size in the viewer, image mode. */}
        <ViewerLink
          hash={`#photo-${moment.id}`}
          className="block overflow-hidden rounded-xl"
          aria-label={`View the photo from ${moment.title} full size`}
        >
          <Image
            src={moment.photo}
            alt={`${moment.title}, ${moment.org}`}
            width={1200}
            height={800}
            sizes="(max-width: 768px) 92vw, 380px"
            className="h-44 w-full object-cover"
          />
        </ViewerLink>

        {moment.certificate ? (
          <ViewerLink
            hash={`#cert-${moment.id}`}
            className="group/polaroid absolute -right-1 -bottom-5 block w-24 rotate-[-6deg] rounded-md border border-line bg-surface p-1.5 shadow-sm transition-transform hover:scale-110 hover:rotate-0 motion-safe:duration-200"
          >
            <Image
              src={moment.certificate.thumb}
              alt=""
              width={400}
              height={566}
              sizes="96px"
              className="h-20 w-full rounded-sm object-cover"
            />
            <span className="mt-1 flex items-center justify-center gap-1 text-[11px] font-semibold text-muted opacity-0 transition-opacity group-hover/polaroid:opacity-100">
              <Search aria-hidden="true" className="h-3 w-3" />
              View
            </span>
            <span className="sr-only">View the certificate for {moment.title}</span>
          </ViewerLink>
        ) : null}
      </div>

      <div className="mt-8">
        <Badge type={moment.type} />
        <h3 className="mt-3 font-display text-h3 font-semibold md:text-h3-lg">{moment.title}</h3>
        <p className="mt-1 text-ui text-muted">
          {moment.org} · {date}
        </p>
        <p className="mt-3 text-body">{moment.moment}</p>

        <p className="mt-4 font-chalk text-chalk text-muted md:text-chalk-lg">
          <span className="sr-only">The memory: </span>
          {moment.memory}
        </p>

        <ul className="mt-4 flex flex-wrap gap-2">
          {moment.skills.map((skill) => (
            <li key={skill}>
              <Chip>{skill}</Chip>
            </li>
          ))}
        </ul>

        {moment.certificate ? (
          <ViewerLink
            hash={`#cert-${moment.id}`}
            className="mt-5 inline-flex items-center gap-1.5 text-ui font-semibold hover:text-gold"
          >
            View certificate
            <span className="sr-only">for {moment.title}</span>
          </ViewerLink>
        ) : null}
      </div>
    </article>
  );
}
