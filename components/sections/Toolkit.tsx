import { Code, Database, Layers, Palette } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { chapterById } from "@/content/chapters";
import { skillGroups, type SkillGroup } from "@/content/skills";

const chapter = chapterById("toolkit");

const icons: Record<SkillGroup["icon"], typeof Code> = {
  code: Code,
  layers: Layers,
  database: Database,
  palette: Palette,
};

/** T-042. Four cards, each with an icon tile and its skill chips. */
export default function Toolkit() {
  return (
    <div className="mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader id="toolkit-heading" label={chapter.label} title={chapter.title} />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {skillGroups.map((group) => {
          const Icon = icons[group.icon];
          return (
            <Card as="li" key={group.id} className="flex flex-col">
              <span className="w-fit rounded-xl bg-tint p-2.5 text-ink">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-h3 font-semibold md:text-h3-lg">
                {group.title}
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <li key={skill}>
                    <Chip>{skill}</Chip>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </ul>
    </div>
  );
}
