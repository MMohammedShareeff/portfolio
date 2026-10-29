import { SectionHeader } from "@/components/ui/SectionHeader";
import { LiveStats } from "./cp/LiveStats";
import { chapterById } from "@/content/chapters";
import { platforms } from "@/content/platforms";

const chapter = chapterById("cp");

/**
 * Chapter 4 (T-044, live since T-075).
 *
 * This file is the part that never changes: the chapter header. Every number lives in
 * `cp/LiveStats.tsx`, which is rendered with the last known values from `platforms.ts` and replaces
 * them with the cached proxy's answer once the chapter nears the viewport.
 *
 * Chess is deliberately absent: it belongs in the chess room, not here (decisions D8 and D11).
 * GitHub moved out to the projects chapter in T-140: a contribution graph is about everything the
 * owner writes, not about problem solving.
 *
 * **"Favourite topics" is gone** (T-153), at the owner's request. It was six chips of placeholder
 * text — `TODO(content)`, never filled in — and a list of topic names says nothing a visitor can
 * check, next to a chapter where every other figure is fetched from the platform that owns it.
 * Section 11's rule is that nothing here is made up, and a claimed strength is the one thing on the
 * page that nobody could verify.
 */
export default function CompetitiveProgramming() {
  return (
    <div className="stagger mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader id="cp-heading" label={chapter.label} title={chapter.title} />

      <div className="mt-8">
        <LiveStats
          fallback={{
            codeforces: platforms.codeforces.fallback,
            leetcode: platforms.leetcode.fallback,
          }}
        />
      </div>
    </div>
  );
}
