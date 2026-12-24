import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import type { Chapter } from "@/content/chapters";
import { journey } from "@/content/journey";

/**
 * T-045. Horizontal on desktop, vertical on mobile, joined by a dashed chalk line.
 *
 * The connecting line is a CSS dashed border rather than an SVG: it has to stretch to whatever
 * the cards end up measuring, which a fixed viewBox cannot do. It uses `--line`, not `--chalk`,
 * because this sits on the page background where chalk white is invisible.
 */
export default function Journey({ chapter }: { chapter: Chapter }) {
  return (
    <div className="stagger mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader
        id="journey-heading"
        label={chapter.label}
        title={chapter.title}
        subtitle={chapter.subtitle}
      />

      {/* Each stop arrives as you reach it (T-153), which is what a route should do. */}
      <ol className="stagger relative mt-10 grid gap-8 md:auto-cols-fr md:[grid-template-columns:repeat(auto-fit,minmax(15rem,1fr))] md:gap-x-5 md:gap-y-10">
        {/* The route: vertical on mobile, horizontal from md up, with gold filling it as you go. */}
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-[7px] border-l-2 border-dashed border-line md:top-[7px] md:right-0 md:bottom-auto md:left-0 md:border-t-2 md:border-l-0"
        />

        <span
          aria-hidden="true"
          className="route-progress absolute top-0 bottom-0 left-[7px] w-0.5 bg-gold md:top-[7px] md:right-0 md:bottom-auto md:left-0 md:h-0.5 md:w-auto"
        />

        {journey.map((entry) => (
          <li key={entry.id} className="relative flex flex-col pl-8 md:pt-8 md:pl-0">
            <span
              aria-hidden="true"
              className="absolute top-1 left-0 h-4 w-4 rounded-full border-2 border-gold bg-page md:top-0 md:left-0"
            />
            <p className="font-chalk text-chalk text-muted md:text-chalk-lg">{entry.year}</p>
            <Card className="mt-2 flex-1">
              <p className="text-ui font-semibold text-muted">{entry.type}</p>
              <h3 className="mt-1 font-display text-h3 font-semibold md:text-h3-lg">
                {entry.title}
              </h3>
              <p className="mt-1 text-ui text-muted">{entry.place}</p>
              {entry.description ? <p className="mt-3 text-body">{entry.description}</p> : null}
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}
