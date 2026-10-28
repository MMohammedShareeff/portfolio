import { Chip } from "@/components/ui/Chip";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { LiveStats } from "./cp/LiveStats";
import { chapterById } from "@/content/chapters";
import { favouriteTopics, platforms } from "@/content/platforms";

const chapter = chapterById("cp");

/**
 * Chapter 4 (T-044, live since T-075).
 *
 * This file is the part that never changes: the chapter header, the two sub-headings and the
 * topic chips. It stays a server component, so none of it costs client JavaScript. Every number
 * lives in `cp/LiveStats.tsx`, which is rendered with the last known values from `platforms.ts`
 * and replaces them with the cached proxy's answer once the chapter nears the viewport.
 *
 * Chess is deliberately absent: it belongs in the chess room, not here (decisions D8 and D11).
 * GitHub moved out to the projects chapter in T-140: a contribution graph is about everything the
 * owner writes, not about problem solving.
 */
export default function CompetitiveProgramming() {
  return (
    <div className="mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader id="cp-heading" label={chapter.label} title={chapter.title} />

      <div className="mt-8">
        <LiveStats
          fallback={{
            codeforces: platforms.codeforces.fallback,
            leetcode: platforms.leetcode.fallback,
          }}
        />
      </div>

      <h3 className="mt-12 font-display text-h3 font-semibold md:text-h3-lg">Favourite topics</h3>
      <ul className="mt-4 flex flex-wrap gap-2">
        {favouriteTopics.map((topic) => (
          <li key={topic}>
            <Chip>{topic}</Chip>
          </li>
        ))}
      </ul>
    </div>
  );
}
