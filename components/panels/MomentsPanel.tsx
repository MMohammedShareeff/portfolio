"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Download, FilterX, Search } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Chip } from "@/components/ui/Chip";
import { StatTile } from "@/components/ui/StatTile";
import { CvThumb } from "@/components/ui/CvThumb";
import { MomentCard } from "@/components/ui/MomentCard";
import { ViewerButton, ViewerLink } from "@/components/ui/ViewerLink";
import { chapterByKind } from "@/content/chapters";
import { moments, type Moment } from "@/content/moments";
import { profile } from "@/content/profile";
import { cn } from "@/lib/cn";

/**
 * Every moment, in one panel (T-062, CLAUDE.md section 7).
 *
 * The CV preview card, summary tiles, filter chips by type, a "Filter by skill" dropdown, the
 * featured moment, the rest grouped by year, and the skills cloud sized by how often a skill comes
 * up. The two filters combine, and clicking a skill in the cloud is the same as choosing it in the
 * dropdown.
 *
 * Filtering is derived state, never copied into an effect: the list, the counts, the cloud and the
 * empty state all fall out of the two `useState` values below.
 */
const cvUpdated = new Date(`${profile.cv.updated}-01`).toLocaleDateString("en-GB", {
  month: "long",
  year: "numeric",
});

const subtitle = chapterByKind("moments")?.subtitle;

/** The order types are offered in, so the chips do not reshuffle as content changes. */
const TYPE_ORDER: Moment["type"][] = [
  "Award",
  "Achievement",
  "Certificate",
  "Competition",
  "Activity",
  "Volunteering",
];

function yearOf(moment: Moment): string {
  return moment.date.slice(0, 4);
}

export default function MomentsPanel({ onClose }: { onClose: () => void }) {
  const [type, setType] = useState<Moment["type"] | "all">("all");
  const [skill, setSkill] = useState("all");

  const ordered = useMemo(() => [...moments].sort((a, b) => b.date.localeCompare(a.date)), []);

  /** How many moments carry each type, so a chip can say so and an empty one can be hidden. */
  const typeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const moment of moments) counts.set(moment.type, (counts.get(moment.type) ?? 0) + 1);
    return counts;
  }, []);

  /** Every skill with its frequency, most used first. Drives the dropdown and the cloud. */
  const skillCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const moment of moments) {
      for (const entry of moment.skills) counts.set(entry, (counts.get(entry) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, []);

  const filtered = useMemo(
    () =>
      ordered.filter(
        (moment) =>
          (type === "all" || moment.type === type) &&
          (skill === "all" || moment.skills.includes(skill)),
      ),
    [ordered, skill, type],
  );

  const filtering = type !== "all" || skill !== "all";
  const clearFilters = () => {
    setType("all");
    setSkill("all");
  };

  // The featured moment leads the panel, and is then left out of the list so it is not shown twice.
  const featured = filtered.find((moment) => moment.featured);
  const rest = featured ? filtered.filter((moment) => moment !== featured) : filtered;

  const years = useMemo(() => {
    const unique = [...new Set(rest.map(yearOf))];
    return unique.sort((a, b) => b.localeCompare(a));
  }, [rest]);

  const certificates = moments.filter((moment) => moment.certificate).length;
  const span =
    ordered.length > 0 ? `${yearOf(ordered[ordered.length - 1])}–${yearOf(ordered[0])}` : "—";

  return (
    <Drawer
      label="silverware"
      title="Moments that shaped me"
      meta={`${moments.length} moments · ${certificates} with a certificate`}
      onClose={onClose}
      size="wide"
    >
      {subtitle ? (
        <p className="max-w-(--container-prose) text-body md:text-body-lg">{subtitle}</p>
      ) : null}

      {/* The CV preview card (CLAUDE.md section 7, "CV section addition"). */}
      <div className="mt-6 flex gap-4 rounded-(--radius-card) border border-line bg-surface p-4">
        <CvThumb />
        <div className="flex min-w-0 flex-col">
          <p className="font-display text-h3 font-semibold">Curriculum vitae</p>
          <p className="mt-1 text-ui text-muted">updated {cvUpdated}</p>
          <div className="mt-auto flex flex-wrap gap-2 pt-3">
            <ViewerButton hash="#cv" size="sm">
              View CV
            </ViewerButton>
            <Button href={profile.cv.file} download variant="outline" size="sm">
              <Download aria-hidden="true" className="h-4 w-4" />
              Download
            </Button>
          </div>
        </div>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <li>
          <StatTile value={moments.length} label="Moments" />
        </li>
        <li>
          <StatTile value={certificates} label="Certificates" />
        </li>
        <li>
          <StatTile value={skillCounts.length} label="Skills collected" />
        </li>
        <li>
          <StatTile value={span} label="Years" />
        </li>
      </ul>

      {/* ------------------------------------------------------------------ filters */}
      <div className="mt-10 flex flex-col gap-4 rounded-(--radius-card) border border-line bg-surface p-4">
        <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
          <FilterChip active={type === "all"} onClick={() => setType("all")}>
            All
            <span className="ml-1.5 text-muted">{moments.length}</span>
          </FilterChip>

          {TYPE_ORDER.filter((candidate) => typeCounts.has(candidate)).map((candidate) => (
            <FilterChip
              key={candidate}
              active={type === candidate}
              onClick={() => setType(candidate)}
            >
              {candidate}
              <span className="ml-1.5 text-muted">{typeCounts.get(candidate)}</span>
            </FilterChip>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <label htmlFor="moments-skill" className="text-ui font-semibold">
              Filter by skill
            </label>
            <select
              id="moments-skill"
              value={skill}
              onChange={(event) => setSkill(event.target.value)}
              className="w-full rounded-lg border border-line bg-page px-3 py-2 text-body text-ink"
            >
              <option value="all">Any skill</option>
              {skillCounts.map(([name, count]) => (
                <option key={name} value={name}>
                  {name} ({count})
                </option>
              ))}
            </select>
          </div>

          {filtering ? (
            <Button variant="outline" size="sm" onClick={clearFilters}>
              <FilterX aria-hidden="true" className="h-4 w-4" />
              Clear filters
            </Button>
          ) : null}
        </div>

        <p aria-live="polite" className="text-ui text-muted">
          {filtering
            ? `${filtered.length} of ${moments.length} moments match.`
            : `Showing all ${moments.length} moments.`}
        </p>
      </div>

      {/* ------------------------------------------------------------------ results */}
      {filtered.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-4 rounded-(--radius-card) border border-dashed border-line p-8 text-center">
          <Search aria-hidden="true" className="h-7 w-7 text-muted" />
          <p className="text-body">
            Nothing matches those two filters together. There is probably a moment for each of them
            on its own.
          </p>
          <Button size="sm" onClick={clearFilters}>
            <FilterX aria-hidden="true" className="h-4 w-4" />
            Clear filters
          </Button>
        </div>
      ) : null}

      {featured ? <FeaturedMoment moment={featured} /> : null}

      {years.map((year) => (
        <section key={year} className="mt-10">
          {/* The year marker in Caveat, one of the few places section 5 allows it. */}
          <h3 className="font-chalk text-chalk text-muted md:text-chalk-lg">{year}</h3>
          <ul className="mt-3 grid gap-5 sm:grid-cols-2">
            {rest
              .filter((moment) => yearOf(moment) === year)
              .map((moment) => (
                <li key={moment.id}>
                  <MomentCard moment={moment} />
                </li>
              ))}
          </ul>
        </section>
      ))}

      {/* ------------------------------------------------------------------ skills cloud */}
      {skillCounts.length > 0 ? (
        <section className="mt-12">
          <h3 className="font-display text-h2 font-bold md:text-h2-lg">
            Skills I collected along the way
          </h3>
          <p className="mt-1 text-ui text-muted">
            Sized by how often they come up. Pick one to filter the list.
          </p>
          <ul className="mt-4 flex flex-wrap items-baseline gap-2">
            {skillCounts.map(([name, count]) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => setSkill(skill === name ? "all" : name)}
                  aria-pressed={skill === name}
                  className={cn(
                    "rounded-full px-3 py-1 font-semibold transition-colors",
                    // Three steps rather than a continuous scale: with a handful of moments the
                    // counts are small, and a smooth ramp would read as noise.
                    count >= 3 ? "text-h3" : count === 2 ? "text-body" : "text-ui",
                    skill === name ? "bg-gold text-on-gold" : "bg-tint text-ink hover:underline",
                  )}
                >
                  {name}
                  <span className="ml-1.5 text-ui font-semibold opacity-60">{count}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Drawer>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1 text-ui font-semibold transition-colors",
        active ? "border-gold bg-gold text-on-gold" : "border-line text-ink hover:border-gold",
      )}
    >
      {children}
    </button>
  );
}

/** The one large moment at the top: photo beside the story rather than above it. */
function FeaturedMoment({ moment }: { moment: Moment }) {
  const date = new Date(moment.date).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

  return (
    <article className="mt-8 overflow-hidden rounded-(--radius-card) border border-line bg-surface md:flex">
      {moment.photo ? (
        <ViewerLink
          hash={`#photo-${moment.id}`}
          className="block md:w-1/2 md:shrink-0"
          aria-label={`View the photo from ${moment.title} full size`}
        >
          <Image
            src={moment.photo}
            alt={`${moment.title}, ${moment.org}`}
            width={1200}
            height={800}
            sizes="(max-width: 768px) 92vw, 420px"
            className="h-56 w-full bg-tint object-cover md:h-full"
          />
        </ViewerLink>
      ) : null}

      <div className="p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge type={moment.type} />
          <span className="rounded-full bg-gold px-2.5 py-0.5 text-ui font-semibold text-on-gold">
            Featured
          </span>
        </div>

        <h3 className="mt-3 font-display text-h2 font-bold md:text-h2-lg">{moment.title}</h3>
        <p className="mt-1 text-ui text-muted">
          {moment.org} · {date}
        </p>
        <p className="mt-3 max-w-(--container-prose) text-body md:text-body-lg">{moment.moment}</p>

        {moment.memory ? (
          <p className="mt-4 font-chalk text-chalk text-muted md:text-chalk-lg">
            <span className="sr-only">The memory: </span>
            {moment.memory}
          </p>
        ) : null}

        <ul className="mt-4 flex flex-wrap gap-2">
          {moment.skills.map((entry) => (
            <li key={entry}>
              <Chip>{entry}</Chip>
            </li>
          ))}
        </ul>

        {moment.certificate ? (
          <ViewerLink
            hash={`#cert-${moment.id}`}
            className="mt-5 inline-flex items-center gap-1.5 text-ui font-semibold hover:underline"
          >
            View certificate
            <span className="sr-only">for {moment.title}</span>
          </ViewerLink>
        ) : null}
      </div>
    </article>
  );
}
