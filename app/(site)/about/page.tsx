import Image from "next/image";
import { MomentCard } from "@/components/about/MomentCard";
import { PageTop } from "@/components/layout/PageTop";
import { RoomTile } from "@/components/rooms/RoomTile";
import { CustomBlock } from "@/components/ui/CustomBlock";
import { Split } from "@/components/ui/Split";
import { TextLink } from "@/components/ui/TextLink";
import { journey } from "@/content/journey";
import { featuredFirst, moments } from "@/content/moments";
import { profile } from "@/content/profile";
import { rooms } from "@/content/rooms";
import { aboutSections, sectionOf, type Section } from "@/content/sections";
import { skillGroups } from "@/content/skills";
import { pageMeta } from "@/lib/pageMeta";
import { readStats } from "@/lib/stats/read";

const section = sectionOf("about");
const title = section?.title ?? "About me";

export const metadata = pageMeta(title, section?.subtitle, "/about/");

export default function AboutPage() {
  return (
    <>
      <PageTop title={title} intro={section?.subtitle} />
      <section
        aria-label="In short"
        className="wrap flex flex-col gap-x-18 gap-y-8 py-22 md:flex-row md:items-center"
      >
        <Image
          src={profile.photo}
          alt={profile.photoAlt}
          width={560}
          height={560}
          className="h-52 w-52 shrink-0 rounded-full border-5 border-gold bg-white object-cover object-top md:h-70 md:w-70"
        />
        <div className="max-w-(--container-prose) min-w-0 space-y-4.5 text-lead">
          {profile.about.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </section>
      {aboutSections.map((entry) => (
        <AboutSection key={entry.id} section={entry} />
      ))}
    </>
  );
}

function AboutSection({ section }: { section: Section }) {
  switch (section.kind) {
    case "journey":
      return (
        <section aria-labelledby="journey" className="bg-surface">
          <div className="wrap py-22">
            <Split id="journey" title={section.title}>
              <ol className="stagger">
                {journey.map((entry) => (
                  <li
                    key={entry.id}
                    className="grid gap-x-8 gap-y-1 border-t border-line py-6.5 sm:grid-cols-[8.5rem_minmax(0,1fr)]"
                  >
                    <p className="font-display font-semibold text-link">{entry.year}</p>
                    <div>
                      <h3 className="font-display text-[1.3125rem] leading-snug font-bold">
                        {entry.title}
                      </h3>
                      <p className="text-[1rem] font-semibold text-link">{entry.place}</p>
                      {entry.description ? (
                        <p className="mt-2 text-muted">{entry.description}</p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </Split>
          </div>
        </section>
      );
    case "toolkit":
      return (
        <section aria-labelledby="toolkit" className="bg-navy text-white">
          <div className="stagger wrap py-22">
            <h2 id="toolkit" className="font-display text-h2 font-bold">
              {section.title}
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
    case "moments":
      return (
        <section aria-labelledby="certificates" className="stagger wrap py-22">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <h2 id="certificates" className="font-display text-h2 font-bold">
              {section.title}
            </h2>
            <TextLink href="/certificates/">
              See all {moments.length > 3 ? moments.length : ""}
            </TextLink>
          </div>
          <ul className="stagger mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredFirst.slice(0, 3).map((moment) => (
              <li key={moment.id}>
                <MomentCard moment={moment} />
              </li>
            ))}
          </ul>
        </section>
      );
    case "training":
      return (
        <section aria-labelledby="hobbies" className="stagger wrap py-22">
          <h2 id="hobbies" className="font-display text-h2 font-bold">
            {section.title}
          </h2>
          <ul className="stagger mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rooms.map((room, index) => (
              <li key={room.id}>
                <RoomTile room={room} index={index} chess={readStats("chesscom").rating} />
              </li>
            ))}
          </ul>
        </section>
      );
    default:
      return <CustomBlock section={section} />;
  }
}
