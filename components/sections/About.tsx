import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatTile } from "@/components/ui/StatTile";
import { chapterById } from "@/content/chapters";
import { profile } from "@/content/profile";
import { headlineStats } from "@/content/stats";

const chapter = chapterById("about");

/** T-041. About paragraph plus the 2x2 grid of stat tiles (CLAUDE.md section 6). */
export default function About() {
  return (
    <div className="mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader id="about-heading" label={chapter.label} title={chapter.title} />
      <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-12">
        <div className="space-y-4">
          {profile.about.map((paragraph) => (
            <p key={paragraph} className="max-w-(--container-prose) text-body md:text-body-lg">
              {paragraph}
            </p>
          ))}
        </div>
        <ul className="grid grid-cols-2 gap-4">
          {headlineStats.map((stat) => (
            <li key={stat.id}>
              <StatTile value={stat.value} label={stat.label} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
