import { ArrowRight, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ChalkDart } from "@/components/chalk/ChalkDart";
import { PanelLink } from "@/components/ui/PanelLink";
import Image from "next/image";
import { PlayDiagram } from "@/components/chalk/PlayDiagram";
import { GitHubActivity } from "./projects/GitHubActivity";
import type { Chapter } from "@/content/chapters";
import { projects, type Project } from "@/content/projects";
import { platforms } from "@/content/platforms";

function hasCaseStudy(project: Project) {
  return project.problem.length + project.plan.length + project.plays.length > 0;
}

/**
 * T-043. One card per project.
 *
 * "Case study" opens the project panel at `#project-{slug}` (T-060). It is a link, not a button,
 * so it can be opened in a new tab and Back closes the panel; hovering it prefetches the panel.
 */
export default function Projects({ chapter }: { chapter: Chapter }) {
  return (
    <div className="stagger mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader
        id="projects-heading"
        label={chapter.label}
        title={chapter.title}
        subtitle={chapter.subtitle}
      />
      {/* One card at a time as you come to it (T-153), not the whole grid at once. */}
      <ul className="stagger mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <Card as="li" key={project.slug} className="group flex flex-col p-0">
            {/* The owner's cover when there is one, otherwise a play drawn for this project. */}
            <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-t-(--radius-card) bg-board">
              {project.cover ? (
                <Image
                  src={project.cover}
                  alt=""
                  width={800}
                  height={450}
                  className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                />
              ) : (
                <PlayDiagram seed={project.slug} className="absolute inset-0 h-full w-full" />
              )}
            </div>

            <div className="flex flex-1 flex-col p-5">
              <p className="font-chalk text-chalk text-muted">{project.type}</p>
              <h3 className="font-display text-h3 font-semibold md:text-h3-lg">{project.title}</h3>
              <p className="mt-2 text-body text-muted">{project.summary}</p>

              <ul className="mt-4 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <li key={tech}>
                    <Chip>{tech}</Chip>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex items-center gap-4 pt-5">
                <PanelLink
                  panel="project"
                  hash={`#project-${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-ui font-semibold hover:underline"
                >
                  {hasCaseStudy(project) ? "Case study" : "Details"}
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1"
                  />
                  {/* The chalk flourish of section 9. Its width is always reserved, so appearing
                      on hover moves nothing beside it. */}
                  <ChalkDart className="opacity-0 transition-opacity group-hover:opacity-100" />
                  <span className="sr-only">for {project.title}</span>
                </PanelLink>
                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-ui font-semibold text-muted hover:text-ink hover:underline"
                  >
                    GitHub
                    <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                    <span className="sr-only">repository for {project.title}</span>
                  </a>
                ) : null}
              </div>
            </div>
          </Card>
        ))}
      </ul>

      {/* What I have been building lately. Moved here from chapter 4 in T-140: a contribution
          graph counts everything, which makes it a picture of building rather than of solving. */}
      <GitHubActivity fallback={platforms.github.fallback} />
    </div>
  );
}
