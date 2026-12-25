import Image from "next/image";
import { FileText } from "lucide-react";
import type { Moment } from "@/content/moments";

/**
 * A certificate, an award or a moment. The picture is the photo of the day if there is one, then the
 * certificate itself; either opens full size.
 */
export function MomentCard({ moment, as: Title = "h3" }: { moment: Moment; as?: "h2" | "h3" }) {
  const { certificate } = moment;
  const picture =
    moment.photo ??
    certificate?.thumb ??
    (certificate?.kind === "image" ? certificate.file : undefined);
  const opens = moment.photo ? `#photo-${moment.id}` : `#cert-${moment.id}`;
  const date = new Date(moment.date).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-(--radius-card) bg-surface">
      {picture ? (
        <a href={opens} className="block bg-tint" aria-label={`${moment.title}, open the picture`}>
          <Image
            src={picture}
            alt=""
            width={800}
            height={600}
            className="aspect-[4/3] w-full object-cover"
          />
        </a>
      ) : certificate ? (
        <a
          href={opens}
          className="flex aspect-[4/3] items-center justify-center bg-board text-gold"
          aria-label={`${moment.title}, open the certificate`}
        >
          <FileText aria-hidden="true" className="h-14 w-14" strokeWidth={1.5} />
        </a>
      ) : null}
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <p className="text-ui font-semibold text-link">
          {moment.type}, {date}
        </p>
        <Title className="mt-1 font-display text-[1.375rem] leading-tight font-bold">
          {moment.title}
        </Title>
        <p className="mt-1 text-muted">{moment.org}</p>
        {moment.moment ? <p className="mt-3">{moment.moment}</p> : null}
        {moment.memory ? (
          <blockquote className="mt-3 text-muted italic">“{moment.memory}”</blockquote>
        ) : null}
        {moment.skills.length > 0 ? (
          <p className="mt-3 text-ui font-semibold text-muted">{moment.skills.join(", ")}</p>
        ) : null}
        {certificate || moment.credentialUrl ? (
          <div className="mt-auto flex flex-wrap gap-x-6 pt-3 font-bold text-link">
            {certificate ? (
              <a
                href={`#cert-${moment.id}`}
                className="inline-flex min-h-11 items-center hover:underline"
              >
                View certificate<span className="sr-only"> for {moment.title}</span>
              </a>
            ) : null}
            {moment.credentialUrl ? (
              <a
                href={moment.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center hover:underline"
              >
                Verify it<span className="sr-only">, opens in a new tab</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
