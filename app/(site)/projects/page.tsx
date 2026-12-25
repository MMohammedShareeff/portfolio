import { PageTop } from "@/components/layout/PageTop";
import { ProjectRow } from "@/components/projects/ProjectCards";
import { ContributionHeatmap } from "@/components/ui/ContributionHeatmap";
import { TextLink } from "@/components/ui/TextLink";
import { platforms } from "@/content/platforms";
import { projects } from "@/content/projects";
import { sectionOf } from "@/content/sections";
import { pageMeta } from "@/lib/pageMeta";
import { readStats } from "@/lib/stats/read";

const section = sectionOf("projects");
const title = section?.title ?? "Projects";

export const metadata = pageMeta(title, section?.subtitle, "/projects/");

export default function ProjectsPage() {
  const github = readStats("github");
  return (
    <>
      <PageTop title={title} intro={section?.subtitle} />
      <div className="wrap pt-16 pb-22">
        <ul className="stagger grid gap-6">
          {projects.map((project, index) => (
            <li key={project.slug}>
              <ProjectRow project={project} index={index} />
            </li>
          ))}
        </ul>

        <section aria-labelledby="github" className="mt-18">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <h2 id="github" className="font-display text-h3 font-bold">
              {github.repos ? `${github.repos} public repositories on GitHub` : "More on GitHub"}
            </h2>
            <TextLink href={platforms.github.profileUrl} external>
              Open my GitHub
            </TextLink>
          </div>
          {github.calendar?.length ? <ContributionHeatmap days={github.calendar} /> : null}
        </section>
      </div>
    </>
  );
}
