import type { Section } from "@/content/sections";
import { skillGroups } from "@/content/skills";

/** The dark band of skills, on the home page and on About. */
export function Skills({ section, title = section.title }: { section: Section; title?: string }) {
  return (
    <section aria-labelledby="toolkit" className="bg-navy text-white">
      <div className="stagger wrap py-22">
        <h2 id="toolkit" className="font-display text-h2 font-bold">
          {title}
        </h2>
        <ul className="stagger mt-9 grid gap-8 sm:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
          {skillGroups.map((group) => (
            <li key={group.id}>
              <h3 className="font-display text-[1.25rem] font-bold text-gold">{group.title}</h3>
              <p className="mt-2 text-[1.125rem] leading-[1.7]">{group.skills.join(", ")}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
