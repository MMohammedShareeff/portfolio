import { Cloud, Code, Database, Layers, Palette, Server, Trophy, Wrench } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { Chapter } from "@/content/chapters";
import { skillGroups, type SkillGroup } from "@/content/skills";
import { cn } from "@/lib/cn";

const icons: Record<SkillGroup["icon"], typeof Code> = {
  code: Code,
  layers: Layers,
  database: Database,
  palette: Palette,
  server: Server,
  wrench: Wrench,
  cloud: Cloud,
  trophy: Trophy,
};

/**
 * The accent a card can wear (T-139), chosen in the studio from this list and never as a hex.
 *
 * **Each pair is measured, in both themes**, because a filled tile needs its own foreground: green
 * and red are dark in light mode and bright in dark mode, so white reads on them in one theme and
 * navy in the other. The ratios, light / dark: gold 9.05 / 9.05, board 6.68 / 10.20, navy
 * 12.73 / 13.97, green 5.61 / 8.61, red 5.59 / 6.69. The default tinted tile is 12.60 / 11.66.
 *
 * Gold is deliberately in the list but is the one to use once: section 5 gives it 5-10% of a screen.
 */
const accents: Record<NonNullable<SkillGroup["accent"]>, string> = {
  none: "bg-tint text-ink",
  gold: "bg-gold text-on-gold",
  board: "bg-board text-on-board",
  navy: "bg-navy text-on-board",
  green: "bg-success text-white dark:text-navy",
  red: "bg-danger text-white dark:text-navy",
};

/** T-042. Four cards, each with an icon tile and its skill chips. */
export default function Toolkit({ chapter }: { chapter: Chapter }) {
  return (
    <div className="stagger mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader
        id="toolkit-heading"
        label={chapter.label}
        title={chapter.title}
        subtitle={chapter.subtitle}
      />
      {/* `stagger` on the grid, not just the chapter (T-153): each card is its own subject, so a
          card rises when it reaches the reading position rather than the grid arriving as one. */}
      <ul className="stagger mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {skillGroups.map((group) => {
          const Icon = icons[group.icon] ?? Code;
          return (
            <Card as="li" key={group.id} className="flex flex-col">
              <span className={cn("w-fit rounded-xl p-2.5", accents[group.accent ?? "none"])}>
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
