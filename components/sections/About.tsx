import { SectionHeader } from "@/components/ui/SectionHeader";
import type { Chapter } from "@/content/chapters";
import { profile } from "@/content/profile";

/**
 * T-041, reduced to its paragraphs at T-154.
 *
 * **The four numbers are gone.** They were a 2x2 grid of tiles, then one hairline-divided panel
 * (T-152), and the owner then asked for them to go entirely. They were a summary of things the page
 * proves properly further down — the project count is the projects chapter, the solved count and the
 * rating are chapter 4's live cards with their own freshness lines, the awards count is the moments
 * chapter — so the only thing they added here was a second, staler copy of four figures.
 *
 * With them went `content/stats.ts` and `about/HeadlineStats.tsx`, the chapter's only client
 * component and its only reason to fetch: this chapter is now server-rendered prose with no
 * JavaScript at all. The live store (`lib/useLiveStats.ts`) is unchanged and still shared, so
 * chapter 4 asks each platform exactly once as before.
 *
 * One column, not two: the paragraphs are capped at 65 characters (section 5) and a second empty
 * column beside them would only be a gap with a name.
 */
export default function About({ chapter }: { chapter: Chapter }) {
  return (
    <div className="stagger mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader
        id="about-heading"
        label={chapter.label}
        title={chapter.title}
        subtitle={chapter.subtitle}
      />
      {/* Nested `stagger` (T-153), so each paragraph arrives as you reach it. */}
      <div className="stagger mt-8 space-y-4">
        {profile.about.map((paragraph) => (
          <p key={paragraph} className="max-w-(--container-prose) text-body md:text-body-lg">
            {paragraph}
          </p>
        ))}
      </div>
    </div>
  );
}
