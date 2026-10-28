import { Fragment, type ComponentType, type ReactNode } from "react";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { OverlayRouter } from "@/components/layout/OverlayRouter";
import { ChapterConnectorLazy } from "@/components/chalk/ChapterConnectorLazy";
import { ChapterMotif } from "@/components/chalk/ChapterMotif";
import { LazySection } from "@/components/ui/LazySection";
import { Hero } from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Toolkit from "@/components/sections/Toolkit";
import Projects from "@/components/sections/Projects";
import CompetitiveProgramming from "@/components/sections/CompetitiveProgramming";
import Journey from "@/components/sections/Journey";
import Moments from "@/components/sections/Moments";
import TrainingGround from "@/components/sections/TrainingGround";
import Contact from "@/components/sections/Contact";
import { chapters } from "@/content/chapters";

/**
 * T-014: the page shell. Every chapter from CLAUDE.md section 6 is here in order with its id, so
 * the nav and progress bar anchors work before the sections exist. The chapter bodies are
 * placeholders with a fixed minimum height; phase 4 replaces them one ticket at a time.
 */

// Chapters are server components, so they are imported directly. They ship no client
// JavaScript, which means next/dynamic would split nothing and deferring them would only hide
// their markup from crawlers (decision D20). LazySection still owns the anchor and the
// near-viewport signal that the live stats chapter will use.
const sections: Record<string, ComponentType> = {
  about: About,
  toolkit: Toolkit,
  projects: Projects,
  cp: CompetitiveProgramming,
  journey: Journey,
  moments: Moments,
  training: TrainingGround,
  contact: Contact,
};

function sectionFor(id: string): ReactNode {
  const Section = sections[id];
  return Section ? <Section /> : null;
}

const minHeights: Record<string, string> = {
  about: "min-h-[26rem]",
  toolkit: "min-h-[26rem]",
  projects: "min-h-[32rem]",
  cp: "min-h-[32rem]",
  journey: "min-h-[28rem]",
  moments: "min-h-[32rem]",
  training: "min-h-[30rem]",
  contact: "min-h-[30rem]",
};

export default function Home() {
  return (
    <>
      <Nav />
      <OverlayRouter />

      {/* `tabIndex` so the skip link in the nav actually moves focus here, not just the scroll
          position (T-100). It never shows a ring: focus arrives from a fragment, not a key. */}
      <main id="main" tabIndex={-1} className="flex-1">
        <Hero />

        {chapters.map((chapter, index) => (
          <Fragment key={chapter.id}>
            {/* The road to this chapter draws itself as you scroll into it (decision D16).
                It sits in the gap between sections, on the page background. */}
            {index > 0 ? (
              <ChapterConnectorLazy
                fromNumber={index}
                stepNumber={index + 1}
                label={chapter.short}
                flip={index % 2 === 0}
              />
            ) : null}
            <LazySection
              id={chapter.id}
              labelledBy={`${chapter.id}-heading`}
              minHeight={minHeights[chapter.id]}
              className={chapter.board ? "bg-board text-on-board" : undefined}
              // Each chapter's own drawing, in chalk on the board bands and in --line on the page
              // background, because white chalk is invisible there (section 7).
              motif={<ChapterMotif id={chapter.id} tone={chapter.board ? "chalk" : "line"} />}
            >
              {sectionFor(chapter.id)}
            </LazySection>
          </Fragment>
        ))}
      </main>

      <Footer />
    </>
  );
}
