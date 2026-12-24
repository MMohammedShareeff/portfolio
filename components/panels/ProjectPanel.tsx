"use client";

import Image from "next/image";
import { ArrowRight, ExternalLink, GitBranch } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Chip } from "@/components/ui/Chip";
import { StatTile } from "@/components/ui/StatTile";
import { ViewerLink } from "@/components/ui/ViewerLink";
import { ChalkArrow } from "@/components/chalk/ChalkArrow";
import { PlayDiagram } from "@/components/chalk/PlayDiagram";
import { PitchLines } from "@/components/chalk/PitchLines";
import { projects, type Project } from "@/content/projects";

/**
 * The project case study, the "match report" (T-061, CLAUDE.md section 7).
 *
 * In order: a device mockup of the cover, the scoreboard facts row, **The problem**, **The game
 * plan** as a play-arrow flowchart, **Key plays**, **Result** as stat tiles, **What I learned**,
 * the gallery, and "Next project" in the footer.
 *
 * It reads the `projects` collection, not an MDX file (decision D29). The studio can write JSON but
 * cannot create a source file, and on Vercel it cannot write files at all, so a case study behind
 * an MDX import could never be added without a commit, which is exactly what D23 rules out.
 *
 * An unknown slug renders nothing, so a stale link leaves the page alone.
 */
export default function ProjectPanel({
  slug,
  onClose,
  onOpenProject,
}: {
  slug: string;
  onClose: () => void;
  /** Moves the panel to another project without closing it. */
  onOpenProject: (slug: string) => void;
}) {
  const index = projects.findIndex((candidate) => candidate.slug === slug);
  if (index === -1) return null;

  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  // The cover is usually also the first gallery image, so it is not shown twice.
  const gallery = project.gallery.filter((file) => file !== project.cover);

  return (
    <Drawer
      label="match report"
      title={project.title}
      meta={project.type}
      onClose={onClose}
      size="wide"
      footer={
        projects.length > 1 ? (
          <button
            type="button"
            onClick={() => onOpenProject(next.slug)}
            className="group inline-flex items-center gap-2 text-ui font-semibold hover:underline"
          >
            <span className="text-muted">Next project</span>
            {next.title}
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1"
            />
          </button>
        ) : null
      }
    >
      <DeviceMockup project={project} />

      {/* The scoreboard: the facts a recruiter scans before reading anything. */}
      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 rounded-(--radius-card) border border-line bg-surface p-4 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none">
        {project.role ? <Fact label="Role" value={project.role} /> : null}
        {project.timeline ? <Fact label="When" value={project.timeline} /> : null}
        {project.team ? <Fact label="Team" value={project.team} /> : null}
        <Fact label="Type" value={project.type} />
      </dl>

      <p className="mt-6 max-w-(--container-prose) text-body md:text-body-lg">{project.summary}</p>

      {project.problem.length > 0 ? (
        <Section label="kick-off" title="The problem">
          <Prose paragraphs={project.problem} />
        </Section>
      ) : null}

      {project.plan.length > 0 ? (
        <Section label="the approach" title="The game plan">
          <ol className="mt-4 flex flex-col gap-4 md:flex-row md:items-stretch">
            {project.plan.map((step, stepIndex) => (
              <li key={step.title} className="flex flex-1 items-stretch gap-4 md:flex-col md:gap-0">
                <div className="flex-1 rounded-(--radius-card) border border-line bg-surface p-4">
                  <span className="font-chalk text-chalk text-gold">{stepIndex + 1}</span>
                  <h4 className="mt-1 font-display text-h3 font-semibold">{step.title}</h4>
                  <p className="mt-1.5 text-body text-muted">{step.detail}</p>
                </div>

                {/* The play arrow between steps: down the column on mobile, along the row on
                    desktop. Drawn in --line, because --chalk is invisible on the page background. */}
                {stepIndex < project.plan.length - 1 ? (
                  <div
                    aria-hidden="true"
                    className="flex shrink-0 items-center justify-center md:h-10 md:w-full"
                  >
                    <ChalkArrow
                      tone="line"
                      size={64}
                      rotate={90}
                      className="md:hidden"
                      strokeWidth={2}
                    />
                    <ChalkArrow tone="line" size={96} className="hidden md:block" strokeWidth={2} />
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {project.plays.length > 0 ? (
        <Section label="the features" title="Key plays">
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {project.plays.map((play) => (
              <li
                key={play.title}
                className="rounded-(--radius-card) border border-line bg-surface p-4"
              >
                <h4 className="font-display text-h3 font-semibold">{play.title}</h4>
                <p className="mt-1.5 text-body text-muted">{play.detail}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {project.results.length > 0 ? (
        <Section label="the scoreline" title="Result">
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {project.results.map((result) => (
              <li key={result.label}>
                <StatTile value={result.value} label={result.label} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {project.learned.length > 0 ? (
        <Section label="after the whistle" title="What I learned">
          <Prose paragraphs={project.learned} />
        </Section>
      ) : null}

      <Section label="the squad" title="Built with">
        <ul className="mt-4 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <li key={tech}>
              <Chip>{tech}</Chip>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-ui font-semibold hover:underline"
            >
              {/* lucide-react v1 ships no brand icons (see T-024), so this is a neutral mark and the
                service is named in words. */}
              <GitBranch aria-hidden="true" className="h-4 w-4" />
              Repository
            </a>
          ) : null}
          {project.demoUrl ? (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-ui font-semibold hover:underline"
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
              Live demo
            </a>
          ) : null}
        </div>
      </Section>

      {gallery.length > 0 ? (
        <Section label="the highlights" title="Gallery">
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {gallery.map((file, galleryIndex) => (
              <li key={file}>
                {/* Opens in the document viewer, image mode, with prev/next through the whole
                    gallery. The viewer sits above the panel, so the panel stays open behind it. */}
                <ViewerLink
                  hash={photoHash(project, galleryIndex)}
                  className="block overflow-hidden rounded-(--radius-card) border border-line"
                  aria-label={`View screenshot ${galleryIndex + 1} of ${project.title} full size`}
                >
                  <Image
                    src={file}
                    alt={`${project.title} screenshot ${galleryIndex + 1}`}
                    width={1200}
                    height={800}
                    sizes="(max-width: 768px) 92vw, 380px"
                    className="h-44 w-full bg-tint object-cover"
                  />
                </ViewerLink>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </Drawer>
  );
}

/** The cover in a board-blue device frame, clickable into the viewer. */
function DeviceMockup({ project }: { project: Project }) {
  return (
    <div className="relative overflow-hidden rounded-(--radius-card) bg-board p-3 md:p-5">
      {/* PitchLines is aria-hidden on its own, like every chalk shape (CLAUDE.md section 13). */}
      <PitchLines
        size={520}
        className="pointer-events-none absolute -top-16 -right-20 opacity-40"
      />
      <div className="relative mx-auto max-w-[36rem]">
        {/* The browser chrome: three dots and a bar, enough to read as a device without pretending
            to be a real one. */}
        <div className="flex items-center gap-1.5 rounded-t-xl border border-on-board/25 bg-navy/60 px-3 py-2">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-on-board/40" />
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-on-board/40" />
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-on-board/40" />
          <span className="ml-2 truncate font-chalk text-chalk text-on-board/70">
            {project.title}
          </span>
        </div>
        {project.cover ? (
          <ViewerLink
            hash={`#photo-${project.slug}`}
            className="block overflow-hidden rounded-b-xl border border-t-0 border-on-board/25"
            aria-label={`View the cover of ${project.title} full size`}
          >
            <Image
              src={project.cover}
              alt={`${project.title} cover`}
              width={1200}
              height={800}
              sizes="(max-width: 768px) 92vw, 560px"
              className="aspect-[3/2] w-full bg-tint object-cover"
            />
          </ViewerLink>
        ) : (
          <div className="overflow-hidden rounded-b-xl border border-t-0 border-on-board/25">
            <PlayDiagram seed={project.slug} className="play-on aspect-[5/2] w-full" />
          </div>
        )}
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-ui font-semibold text-muted">{label}</dt>
      <dd className="mt-0.5 font-display text-h3 font-semibold">{value}</dd>
    </div>
  );
}

function Section({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <p className="font-chalk text-chalk text-muted">{label}</p>
      <h3 className="font-display text-h2 font-bold md:text-h2-lg">{title}</h3>
      {children}
    </section>
  );
}

function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="mt-3 flex max-w-(--container-prose) flex-col gap-3">
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="text-body md:text-body-lg">
          {paragraph}
        </p>
      ))}
    </div>
  );
}

/** The viewer counts the cover as the first image, when there is one. */
function photoHash(project: Project, galleryIndex: number): string {
  const position = project.cover ? galleryIndex + 1 : galleryIndex;
  return position === 0 ? `#photo-${project.slug}` : `#photo-${project.slug}-${position}`;
}
