import { ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MomentCard } from "@/components/ui/MomentCard";
import { PanelLink } from "@/components/ui/PanelLink";
import type { Chapter } from "@/content/chapters";
import { moments } from "@/content/moments";

/**
 * T-046. Three or four moments on the home page, with the full list behind "See all moments".
 */
const featured = [...moments]
  .sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false))
  .slice(0, 3);

export default function Moments({ chapter }: { chapter: Chapter }) {
  return (
    <div className="stagger mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader
        id="moments-heading"
        label={chapter.label}
        title={chapter.title}
        subtitle={chapter.subtitle}
        action={
          <PanelLink
            panel="moments"
            hash="#moments-all"
            className="inline-flex items-center gap-1.5 text-ui font-semibold hover:underline"
          >
            See all moments
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </PanelLink>
        }
      />

      <div className="relative mt-10">
        {/* The chalk line joining the moments (CLAUDE.md section 6), on the page background so it
            uses --line rather than --chalk. */}
        <span
          aria-hidden="true"
          className="absolute top-[88px] right-0 left-0 hidden border-t-2 border-dashed border-line lg:block"
        />
        <ul className="stagger relative grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((moment) => (
            <li key={moment.id}>
              <MomentCard moment={moment} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
