import Link from "next/link";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/cn";
import { ProjectFact } from "./ProjectFact";

export const projectHref = (slug: string) => `/projects/${slug}/`;

/** The three grounds a project's number can sit on, in turn, so a list of them has a rhythm. */
const TONES = [
  { tone: "bg-navy text-white", accent: "text-gold" },
  { tone: "bg-board text-white", accent: "text-white" },
  { tone: "bg-line text-ink", accent: "text-ink" },
];

function Tech({ stack }: { stack: string[] }) {
  return <p className="mt-3.5 text-ui font-semibold text-link">{stack.join(", ")}</p>;
}

function More({ project }: { project: Project }) {
  const study = project.problem.length + project.plan.length + project.plays.length > 0;
  return (
    <span className="mt-auto pt-5 font-bold text-link">
      {study ? "Read the case study" : "See the project"}{" "}
      <span aria-hidden="true" className="arrow">
        →
      </span>
    </span>
  );
}

/** The first project on the home page, with its number as big as the design allows. */
export function FeatureCard({ project }: { project: Project }) {
  return (
    <Link
      href={projectHref(project.slug)}
      className="lift grid overflow-hidden rounded-(--radius-card) bg-surface md:grid-cols-2"
    >
      <div className="flex min-w-0 flex-col p-7 md:p-11">
        <h3 className="font-display text-[1.875rem] leading-[1.15] font-bold tracking-[-0.01em]">
          {project.title}
        </h3>
        <p className="mt-3.5 text-muted">{project.summary}</p>
        <Tech stack={project.stack} />
        <More project={project} />
      </div>
      <ProjectFact project={project} large className="md:p-11" />
    </Link>
  );
}

export function SmallCard({ project }: { project: Project }) {
  return (
    <Link
      href={projectHref(project.slug)}
      className="lift flex h-full flex-col rounded-(--radius-card) bg-surface p-7 md:px-11 md:py-9"
    >
      <h3 className="font-display text-h3 font-bold">{project.title}</h3>
      <p className="mt-2.5 text-muted">{project.summary}</p>
      <Tech stack={project.stack} />
    </Link>
  );
}

/** One row of the Projects page. The editor's preview draws the same thing. */
export function ProjectRow({
  project,
  index = 0,
  preview = false,
}: {
  project: Project;
  index?: number;
  preview?: boolean;
}) {
  const body = (
    <>
      <ProjectFact project={project} {...TONES[index % TONES.length]} />
      <div className="flex min-w-0 flex-col p-7 md:px-11 md:py-9">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="font-display text-[1.75rem] leading-[1.2] font-bold tracking-[-0.01em]">
            {project.title}
          </h2>
          {project.timeline ? <p className="text-[1rem] text-muted">{project.timeline}</p> : null}
        </div>
        <p className="mt-3 max-w-140 text-muted">{project.summary}</p>
        <Tech stack={project.stack} />
        <More project={project} />
      </div>
    </>
  );
  const classes =
    "grid overflow-hidden rounded-(--radius-card) bg-surface md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]";

  return preview ? (
    <div className={cn(classes, "shadow-[inset_0_0_0_1px_var(--line)]")}>{body}</div>
  ) : (
    <Link href={projectHref(project.slug)} className={cn("lift", classes)}>
      {body}
    </Link>
  );
}
