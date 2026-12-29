import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTop } from "@/components/layout/PageTop";
import { DailyTables } from "@/components/projects/DailyTables";
import { projectHref } from "@/components/projects/ProjectCards";
import { Button } from "@/components/ui/Button";
import { Split } from "@/components/ui/Split";
import { TextLink } from "@/components/ui/TextLink";
import { VideoGrid } from "@/components/ui/VideoGrid";
import { projectBySlug, projects, type Project } from "@/content/projects";
import { projectGallery } from "@/lib/documents";
import { NONE, orNone, pageMeta } from "@/lib/pageMeta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return orNone(
    projects.map(({ slug }) => ({ slug })),
    { slug: NONE },
  );
}

export async function generateMetadata({ params }: Props) {
  const project = projectBySlug((await params).slug);
  return project ? pageMeta(project.title, project.summary, projectHref(project.slug)) : {};
}

export default async function ProjectPage({ params }: Props) {
  const project = projectBySlug((await params).slug);
  if (!project) notFound();

  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const facts = [project.type, project.role, project.timeline, project.team].filter(Boolean);
  const pictures = projectGallery(project.slug);

  return (
    <article>
      <PageTop
        title={project.title}
        intro={project.summary}
        back={
          <Link
            href="/projects/"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-on-board hover:text-white hover:underline"
          >
            <span aria-hidden="true">←</span> All projects
          </Link>
        }
      >
        <div className="wrap -mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 pb-12 text-[1rem] text-on-board">
          <p>{[...facts, project.stack.join(", ")].join(" · ")}</p>
        </div>
      </PageTop>

      {project.results.length > 0 ? (
        <section aria-label="Results" className="bg-band">
          <dl className="wrap grid grid-cols-2 gap-x-6 gap-y-7 py-11 sm:grid-cols-[repeat(auto-fit,minmax(11.5rem,1fr))] sm:gap-x-10">
            {project.results.map((result) => (
              <div key={result.label} className="flex min-w-0 flex-col-reverse justify-end">
                <dt className="mt-2 font-semibold text-band-ink">{result.label}</dt>
                <dd className="font-display text-[clamp(2rem,4.4vw,3.5rem)] leading-none font-bold tracking-[-0.03em] break-words text-band-strong">
                  {result.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {project.problem.length > 0 ? (
        <section aria-labelledby="problem" className="wrap py-22">
          <Split id="problem" title="The problem">
            <Prose paragraphs={project.problem} />
          </Split>
        </section>
      ) : null}

      {project.plan.length > 0 ? (
        <section aria-labelledby="approach" className="bg-tint">
          <div className="stagger wrap py-22">
            <h2 id="approach" className="font-display text-h2 font-bold">
              The approach
            </h2>
            {project.drawing === "daily-tables" ? <DailyTables /> : null}
            <ol className="stagger mt-10 grid gap-8 md:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
              {project.plan.map((step) => (
                <li key={step.title} className="border-t-3 border-link pt-4.5">
                  <h3 className="font-display text-[1.375rem] leading-tight font-bold">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-muted">{step.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {project.plays.length > 0 ? (
        <section aria-labelledby="features" className="wrap py-22">
          <Split id="features" title="What it does">
            <ul className="border-t border-line">
              {project.plays.map((play) => (
                <li key={play.title} className="border-b border-line py-6">
                  <h3 className="font-display text-[1.375rem] leading-tight font-bold">
                    {play.title}
                  </h3>
                  <p className="mt-2 text-muted">{play.detail}</p>
                </li>
              ))}
            </ul>
          </Split>
        </section>
      ) : null}

      {project.videos.length > 0 ? (
        <section aria-labelledby="videos" className="wrap py-22">
          <h2 id="videos" className="font-display text-h2 font-bold">
            Videos
          </h2>
          <VideoGrid videos={project.videos} />
        </section>
      ) : null}

      {pictures.length > 0 ? <Pictures project={project} pictures={pictures} /> : null}

      {project.learned.length > 0 ? (
        <section aria-labelledby="learned" className="wrap py-22">
          <Split id="learned" title="What I learned">
            <Prose paragraphs={project.learned} />
          </Split>
        </section>
      ) : null}

      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5 border-t border-line py-14">
          <div className="flex flex-wrap gap-3">
            {project.demoUrl ? (
              <Button
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="solid"
              >
                Open it live
              </Button>
            ) : null}
            {project.repoUrl ? (
              <Button
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant={project.demoUrl ? "outline" : "solid"}
              >
                See the code on GitHub
              </Button>
            ) : null}
          </div>
          {next !== project ? (
            <TextLink href={projectHref(next.slug)}>Next project: {next.title}</TextLink>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="space-y-4 text-lead">
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}

function Pictures({
  project,
  pictures,
}: {
  project: Project;
  pictures: ReturnType<typeof projectGallery>;
}) {
  return (
    <section aria-labelledby="pictures" className="stagger wrap pb-22 not-first:pt-22">
      <h2 id="pictures" className="font-display text-h2 font-bold">
        Pictures
      </h2>
      <ul className="stagger mt-8 grid gap-6 sm:grid-cols-2">
        {pictures.map((picture, index) => (
          <li key={picture.hash}>
            <a
              href={picture.hash}
              className="lift block overflow-hidden rounded-(--radius-card) bg-tint"
            >
              <Image
                src={picture.file}
                alt={`${project.title}, picture ${index + 1}. Opens full size.`}
                width={1200}
                height={800}
                className="aspect-[3/2] w-full object-cover"
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
