import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatTile } from "@/components/ui/StatTile";
import { Skeleton } from "@/components/ui/Skeleton";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { ChalkArrow } from "@/components/chalk/ChalkArrow";
import { ChalkCircle } from "@/components/chalk/ChalkCircle";
import { ChalkX } from "@/components/chalk/ChalkX";
import { ChalkO } from "@/components/chalk/ChalkO";
import { PitchLines } from "@/components/chalk/PitchLines";
import { ChalkUnderline } from "@/components/chalk/ChalkUnderline";
import type { Moment } from "@/content/moments";

/**
 * TEMPORARY playground for T-020 and T-021. Not linked from anywhere and deleted at T-114.
 * It is not main content, so it does not breach decision D1.
 */

export const metadata = { robots: { index: false, follow: false } };

const tokens = [
  "bg-page",
  "bg-surface",
  "bg-board",
  "bg-navy",
  "bg-tint",
  "bg-gold",
  "bg-success",
  "bg-danger",
];

const momentTypes: Moment["type"][] = [
  "Award",
  "Achievement",
  "Certificate",
  "Competition",
  "Activity",
  "Volunteering",
];

export default function UiPlayground() {
  return (
    <main className="mx-auto max-w-(--container-content) space-y-12 px-4 py-12">
      <div className="flex items-center justify-between">
        <SectionHeader id="ui-heading" label="Temporary · T-020" title="UI playground" />
        <ThemeToggle />
      </div>

      <section aria-labelledby="colors">
        <h3 id="colors" className="font-display text-h3 font-semibold">
          Colour tokens
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tokens.map((token) => (
            <div key={token} className="rounded-(--radius-card) border border-line p-2">
              <div className={`${token} h-14 rounded-lg`} />
              <p className="mt-2 text-ui font-semibold text-muted">{token}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="type">
        <h3 id="type" className="font-display text-h3 font-semibold">
          Type scale
        </h3>
        <p className="mt-3 font-display text-display font-bold md:text-display-lg">Display</p>
        <p className="font-display text-h2 font-bold md:text-h2-lg">Chapter title</p>
        <p className="font-display text-h3 font-semibold md:text-h3-lg">Card title</p>
        <p className="text-body md:text-body-lg">Body copy in Manrope at the reading size.</p>
        <p className="text-ui font-semibold md:text-ui-lg">UI label</p>
        <p className="font-chalk text-chalk md:text-chalk-lg">Chalk note in Caveat</p>
      </section>

      <section aria-labelledby="buttons">
        <h3 id="buttons" className="font-display text-h3 font-semibold">
          Buttons, chips and badges
        </h3>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button href="#buttons" variant="outline" size="sm">
            As a link
          </Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip>TypeScript</Chip>
          <Chip>Next.js</Chip>
          <Chip dashed>Football</Chip>
          <Chip dashed>Chess</Chip>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {momentTypes.map((type) => (
            <Badge key={type} type={type} />
          ))}
        </div>
      </section>

      <section aria-labelledby="cards">
        <h3 id="cards" className="font-display text-h3 font-semibold">
          Cards, tiles and skeletons
        </h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <h4 className="font-display text-h3 font-semibold">Card title</h4>
            <p className="mt-2 text-body text-muted">Hover to lift it and turn the border gold.</p>
          </Card>
          <StatTile value="12" label="Projects shipped" />
          <StatTile value="1650" label="Contest rating" />
          <div className="space-y-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </section>

      <section aria-labelledby="chalk" className="rounded-(--radius-card) bg-board p-6">
        <h3 id="chalk" className="font-display text-h3 font-semibold text-on-board">
          Chalk system, on a board band
        </h3>
        <div className="mt-4 flex flex-wrap items-center gap-8">
          <ChalkArrow />
          <ChalkCircle />
          <ChalkX />
          <ChalkO />
          <PitchLines size={300} />
          <ChalkUnderline />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-8">
          <ChalkArrow draw />
          <ChalkCircle draw />
          <ChalkX draw />
          <ChalkO draw />
        </div>
      </section>
    </main>
  );
}
