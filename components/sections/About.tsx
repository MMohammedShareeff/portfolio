import { SectionHeader } from "@/components/ui/SectionHeader";
import { HeadlineStats } from "./about/HeadlineStats";
import { chapterById } from "@/content/chapters";
import { profile } from "@/content/profile";
import { headlineStats } from "@/content/stats";

const chapter = chapterById("about");

/**
 * T-041. About paragraph plus the 2x2 grid of stat tiles (CLAUDE.md section 6).
 *
 * The paragraphs stay server-rendered; the tiles are a client component because two of the four
 * are a platform's live number, which chapter 4 also shows (T-076).
 */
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
        <HeadlineStats stats={headlineStats} />
      </div>
    </div>
  );
}
