import { ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MomentCard } from "@/components/ui/MomentCard";
import { PanelLink } from "@/components/ui/PanelLink";
import { chapterById } from "@/content/chapters";
import { moments, momentsSubtitle } from "@/content/moments";

const chapter = chapterById("moments");

/**
 * T-046. Three or four moments on the home page, with the full list behind "See all moments".
 *
 * The subtitle is fixed word for word by CLAUDE.md section 12 and comes from content, so it can
 * never be reworded here by accident.
 */
const featured = moments.slice(0, 3);

export default function Moments() {
  return (
    <div className="stagger mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader
        id="moments-heading"
        label={chapter.label}
        title={chapter.title}
        subtitle={momentsSubtitle}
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
