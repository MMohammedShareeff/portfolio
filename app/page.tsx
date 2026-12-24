import { Fragment, type ComponentType, type ReactNode } from "react";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { OverlayRouter } from "@/components/layout/OverlayRouter";
import { RevealOnScroll } from "@/components/layout/RevealOnScroll";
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
import CustomSection from "@/components/sections/CustomSection";
import { JsonLd } from "@/components/layout/JsonLd";
import { chapters, type Chapter, type ChapterKind } from "@/content/chapters";

// Chapters are server components, so they are imported directly. They ship no client
// JavaScript, which means next/dynamic would split nothing and deferring them would only hide
// their markup from crawlers (decision D20). LazySection still owns the anchor and the
// near-viewport signal that the live stats chapter will use.
const sections: Record<ChapterKind, ComponentType<{ chapter: Chapter }>> = {
  about: About,
  toolkit: Toolkit,
  projects: Projects,
  cp: CompetitiveProgramming,
  journey: Journey,
  moments: Moments,
  training: TrainingGround,
  contact: Contact,
  custom: CustomSection,
};

function sectionFor(chapter: Chapter): ReactNode {
  const Section = sections[chapter.kind];
  return <Section chapter={chapter} />;
}

/**
 * Which overlay each chapter can open, so its code can be warmed while the chapter is still on its
 * way up the screen (T-156). Names rather than loaders, because this file is a server component.
 *
 * Only the chapters that actually hold a trigger appear here: the project cards open a case study,
 * the room cards open a room, the moments chapter opens both its panel and the document viewer
 * (the certificate polaroids), and the contact chapter opens the viewer for the CV. Nothing else
 * has an overlay, so nothing else downloads one.
 */
const prefetches: Partial<
  Record<ChapterKind, readonly ("project" | "room" | "moments" | "viewer")[]>
> = {
  projects: ["project"],
  moments: ["moments", "viewer"],
  training: ["room"],
  contact: ["viewer"],
};

const minHeights: Record<ChapterKind, string> = {
  about: "min-h-[26rem]",
  toolkit: "min-h-[26rem]",
  projects: "min-h-[32rem]",
  cp: "min-h-[32rem]",
  journey: "min-h-[28rem]",
  moments: "min-h-[32rem]",
  training: "min-h-[30rem]",
  contact: "min-h-[30rem]",
  custom: "min-h-[20rem]",
};

export default function Home() {
  return (
    <>
      <JsonLd />
      <Nav />
      <OverlayRouter />
      {/* Plays each block's entrance once as it arrives (T-157). Renders nothing, and hides
          nothing unless it is actually running: see the component for why that matters. */}
      <RevealOnScroll />

      {/* `tabIndex` so the skip link in the nav actually moves focus here, not just the scroll
          position (T-100). It never shows a ring: focus arrives from a fragment, not a key. */}
      <main id="main" tabIndex={-1} className="flex-1">
        <Hero />

        {/* **No connectors between chapters** (D35, T-150). Seven of them, each about half a
            viewport tall and mostly empty, added three and a half screens of nothing to a page whose
            job is to be read. The same sense of place now comes from two things that cost no space:
            the progress line in the nav, and each chapter's own motif. `ChapterConnector` and its
            lazy wrapper are kept on disk, unused, in case the road comes back. */}
        {chapters.map((chapter) => (
          <Fragment key={chapter.id}>
            <LazySection
              id={chapter.id}
              labelledBy={`${chapter.id}-heading`}
              minHeight={minHeights[chapter.kind]}
              prefetch={prefetches[chapter.kind]}
              className={chapter.board ? "bg-board text-on-board" : undefined}
              // Each chapter's own drawing, in chalk on the board bands and in --line on the page
              // background, because white chalk is invisible there (section 7).
              motif={<ChapterMotif id={chapter.kind} tone={chapter.board ? "chalk" : "line"} />}
            >
              {sectionFor(chapter)}
            </LazySection>
          </Fragment>
        ))}
      </main>

      <Footer />
    </>
  );
}
