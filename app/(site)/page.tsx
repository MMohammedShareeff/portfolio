import Image from "next/image";
import { Hobbies } from "@/components/about/Hobbies";
import { Skills } from "@/components/about/Skills";
import { Climb } from "@/components/brand/Climb";
import { JsonLd } from "@/components/layout/JsonLd";
import { OldLinks } from "@/components/layout/OldLinks";
import { FeatureCard, SmallCard } from "@/components/projects/ProjectCards";
import { CustomBlock } from "@/components/ui/CustomBlock";
import { Button } from "@/components/ui/Button";
import { Split } from "@/components/ui/Split";
import { TextLink } from "@/components/ui/TextLink";
import { journey } from "@/content/journey";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { homeSections, sectionOf, type Section } from "@/content/sections";
import { ratingLine, readStats } from "@/lib/stats/read";

export default function Home() {
  return (
    <>
      <JsonLd />
      <OldLinks />
      <Hero />
      {homeSections.map((section) => (
        <HomeSection key={section.id} section={section} />
      ))}
    </>
  );
}

function HomeSection({ section }: { section: Section }) {
  switch (section.kind) {
    case "projects":
      return <Selected section={section} />;
    case "cp":
      return <SolvedBand section={section} />;
    case "journey":
      return <ShortJourney section={section} />;
    case "toolkit":
      return <Skills section={section} title={section.homeTitle} />;
    case "training":
      return <Hobbies section={section} title={section.homeTitle} />;
    default:
      return <CustomBlock section={section} />;
  }
}

function Hero() {
  const ratings = ratingLine();
  const figures = [
    [ratings[0], "first"],
    [Math.max(...ratings), "peak"],
    [ratings[ratings.length - 1], "now"],
  ] as const;

  return (
    <section aria-labelledby="name" className="overflow-hidden bg-board text-white">
      <div className="wrap flex flex-col-reverse gap-x-10 gap-y-8 pt-8 md:flex-row md:items-center md:justify-between md:pt-14">
        <div className="min-w-0 md:flex-[1_1_32rem]">
          <h1 id="name" className="rise font-display text-display font-bold">
            {profile.name}
          </h1>
          <p
            className="rise mt-4.5 font-display text-[clamp(1.375rem,2.4vw,1.875rem)] leading-tight font-semibold text-gold"
            style={{ animationDelay: "0.1s" }}
          >
            {profile.title}
          </p>
          <p
            className="rise mt-4.5 max-w-125 text-h4 leading-[1.55] text-on-board"
            style={{ animationDelay: "0.2s" }}
          >
            {profile.tagline}
          </p>
          <div className="rise mt-7.5 flex flex-wrap gap-3" style={{ animationDelay: "0.3s" }}>
            {sectionOf("projects") ? (
              <Button href="/projects/" page>
                See my projects
              </Button>
            ) : null}
            <Button href="#cv" variant="outline">
              Read my CV
            </Button>
          </div>
        </div>
        <Image
          src={profile.photo}
          alt={profile.photoAlt}
          width={600}
          height={600}
          priority
          className="rise h-44 w-44 shrink-0 rounded-full border-5 border-gold bg-white object-cover object-top md:h-[clamp(13rem,24vw,18.75rem)] md:w-[clamp(13rem,24vw,18.75rem)]"
        />
      </div>

      <div className="mt-6 md:mt-2">
        <Climb ratings={ratings} />
      </div>
      <div className="-mt-px bg-deep">
        <div className="wrap flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3.5 pt-3 pb-8">
          <p className="text-on-board">
            This line is real: {ratings.length} rated Codeforces contests, first to latest.
          </p>
          <dl className="flex flex-wrap gap-x-[clamp(1rem,3vw,2.25rem)] gap-y-2">
            {figures.map(([value, label], index) => (
              <div key={label} className="flex flex-row-reverse items-baseline gap-1.5">
                <dt className="text-[1rem] text-on-board">{label}</dt>
                <dd
                  className={`font-display text-[1.375rem] font-bold ${index === 2 ? "text-gold" : ""}`}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Selected({ section }: { section: Section }) {
  const [first, ...rest] = projects;
  return (
    <section aria-labelledby="projects" className="wrap py-[clamp(4rem,8vw,6.5rem)]">
      <div className="stagger">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 id="projects" className="font-display text-h2 font-bold">
            {section.homeTitle ?? section.title}
          </h2>
          <TextLink href="/projects/">All projects</TextLink>
        </div>
        <div className="mt-8">
          <FeatureCard project={first} />
        </div>
        {rest.length > 0 ? (
          <ul className="stagger mt-6 grid gap-6 md:grid-cols-2">
            {rest.slice(0, 2).map((project) => (
              <li key={project.slug}>
                <SmallCard project={project} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

function SolvedBand({ section }: { section: Section }) {
  const solved = readStats("codeforces").solved?.total;
  if (!solved) return null;
  return (
    <section aria-labelledby="solved" className="bg-band text-band-ink">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-14 gap-y-8 py-16">
        <h2
          id="solved"
          className="flex min-w-0 flex-[1_1_30rem] flex-wrap items-center gap-x-14 gap-y-5"
        >
          <span className="font-display text-[clamp(5.5rem,12vw,9.375rem)] leading-[0.9] font-bold tracking-[-0.05em] text-band-strong">
            {solved}
          </span>{" "}
          <span className="min-w-0 flex-[1_1_16rem] font-display text-[clamp(1.625rem,3vw,2.125rem)] leading-[1.15] font-bold text-band-strong">
            {section.homeTitle ?? section.title}
          </span>
        </h2>
        <Button href="/problem-solving/" page variant="solid">
          See the contests
        </Button>
      </div>
    </section>
  );
}

function ShortJourney({ section }: { section: Section }) {
  return (
    <section aria-labelledby="journey" className="wrap py-[clamp(4rem,8vw,6.5rem)]">
      <Split
        id="journey"
        title={section.homeTitle ?? section.title}
        aside={
          <>
            {section.subtitle ? <p className="mt-4 text-muted">{section.subtitle}</p> : null}
            {sectionOf("about") ? (
              <TextLink href="/about/" className="mt-2.5">
                More about me
              </TextLink>
            ) : null}
          </>
        }
      >
        <ol className="border-t-2 border-ink">
          {journey.slice(0, 4).map((entry) => (
            <li
              key={entry.id}
              className="grid gap-x-8 gap-y-1 border-b border-line py-5.5 sm:grid-cols-[8.5rem_minmax(0,1fr)]"
            >
              <p className="font-display font-semibold text-link">{entry.year}</p>
              <div>
                <h3 className="text-h4 font-bold">{entry.title}</h3>
                <p className="text-muted">{entry.place}</p>
              </div>
            </li>
          ))}
        </ol>
      </Split>
    </section>
  );
}
