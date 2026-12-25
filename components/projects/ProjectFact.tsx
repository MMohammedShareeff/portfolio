import Image from "next/image";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/cn";

/**
 * The coloured half of a project card: the cover if there is one, otherwise the project's first
 * result set very large. A project with neither shows its type, so the block is never empty.
 */
export function ProjectFact({
  project,
  tone = "bg-board text-white",
  accent = "text-gold",
  large = false,
  className,
}: {
  project: Pick<Project, "title" | "type" | "cover" | "results">;
  tone?: string;
  accent?: string;
  large?: boolean;
  className?: string;
}) {
  const [main, ...others] = project.results;

  if (project.cover) {
    return (
      <div className={cn("relative min-h-56 overflow-hidden bg-board", className)}>
        <Image
          src={project.cover}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 560px"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div className={cn("flex min-h-56 flex-col justify-center p-7 md:p-10", tone, className)}>
      <p
        className={cn(
          "font-display font-bold tracking-[-0.03em] break-words",
          large ? "text-[clamp(3.5rem,8vw,6.5rem)]" : "text-[clamp(2.25rem,4.4vw,3.5rem)]",
          "leading-[1.05]",
          accent,
        )}
      >
        {main ? main.value : project.type}
      </p>
      {main ? <p className="mt-2.5 text-h4 font-semibold">{main.label}</p> : null}
      {large && others.length > 0 ? (
        <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-4">
          {others.slice(0, 2).map((result) => (
            <div key={result.label} className="flex flex-col-reverse">
              <dt className="text-[1rem] opacity-85">{result.label}</dt>
              <dd className="font-display text-h3 font-bold">{result.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}
