import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { ChalkArrow } from "@/components/chalk/ChalkArrow";
import { ChalkUnderline } from "@/components/chalk/ChalkUnderline";
import { ChalkX } from "@/components/chalk/ChalkX";
import { ChalkO } from "@/components/chalk/ChalkO";
import { PitchLines } from "@/components/chalk/PitchLines";
import { profile } from "@/content/profile";

/**
 * T-040. The board band at the top of the page.
 *
 * This is a **server component**: the load sequence from CLAUDE.md section 9 runs on CSS
 * keyframes, not Framer Motion, so the hero costs no client JavaScript, counts toward the LCP
 * immediately, and stays readable if the JavaScript never arrives. Reduced motion is handled by
 * the global block in globals.css, which collapses every animation to nothing.
 *
 * Order: the photo ring draws in (0.6s, no delay), then the label, name, title, tagline, pills and
 * buttons stagger in even 100ms steps, and the chalk note beside the photo is drawn last.
 *
 * **The timing is the budget** (T-091). Each step is `rise`, 0.5s, so the sequence ends at the last
 * delay plus 0.5s: 0.7 + 0.5 = **1.2s**, which is exactly what section 9 allows and no more. It had
 * drifted to 1.3s as elements were added, because the delays were nudged one at a time without
 * anyone adding up the total. Even steps are also what makes it read as one movement rather than
 * seven; if a step is added, the whole ladder has to be recut, not extended.
 */
export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="top-heading"
      className="relative overflow-hidden bg-board text-on-board"
    >
      <PitchLines
        size={520}
        className="pointer-events-none absolute -top-10 -right-24 opacity-60"
      />
      <ChalkX
        size={38}
        rotate={-12}
        className="pointer-events-none absolute top-24 right-[18%] hidden opacity-70 lg:block"
      />
      <ChalkO
        size={34}
        rotate={8}
        className="pointer-events-none absolute right-[8%] bottom-24 hidden opacity-70 lg:block"
      />

      <div className="relative mx-auto grid max-w-(--container-content) gap-10 px-4 py-16 md:grid-cols-[1fr_auto] md:items-center md:py-24">
        {/* Photo first in the markup on mobile, beside the text from md up (CLAUDE.md T-040). */}
        <div className="order-first flex items-center justify-center gap-3 md:order-last md:flex-row-reverse md:gap-4">
          <div className="animate-ring-in rounded-full ring-4 ring-gold">
            <Image
              src={profile.photo}
              alt={profile.photoAlt}
              width={300}
              height={300}
              priority
              sizes="(max-width: 768px) 60vw, 300px"
              className="h-40 w-40 rounded-full object-cover md:h-[300px] md:w-[300px]"
            />
          </div>
          <div
            className="animate-rise flex flex-col items-center"
            style={{ animationDelay: "0.7s" }}
          >
            <p className="font-chalk whitespace-nowrap text-chalk text-gold md:text-chalk-lg">
              {profile.photoNote}
            </p>
            <ChalkArrow size={110} className="-mt-1 opacity-80" />
          </div>
        </div>

        <div>
          <p
            className="animate-rise text-ui font-semibold tracking-[0.2em] text-gold uppercase"
            style={{ animationDelay: "0.1s" }}
          >
            The game plan
          </p>
          <h1
            id="top-heading"
            className="animate-rise mt-4 font-display text-display font-bold md:text-display-lg"
            style={{ animationDelay: "0.2s" }}
          >
            {profile.name}
          </h1>
          <div className="animate-rise mt-3 w-fit" style={{ animationDelay: "0.3s" }}>
            <p className="font-display text-h2 font-bold md:text-h2-lg">{profile.title}</p>
            {/* The gold marker sits under "Competitive Programmer" (CLAUDE.md section 6). */}
            <ChalkUnderline size={300} className="mt-1 ml-auto block max-w-full" />
          </div>
          <p
            className="animate-rise mt-4 max-w-(--container-prose) text-body md:text-body-lg"
            style={{ animationDelay: "0.4s" }}
          >
            {profile.tagline}
          </p>
          <ul className="animate-rise mt-6 flex flex-wrap gap-2" style={{ animationDelay: "0.5s" }}>
            {profile.interests.map((interest) => (
              <li key={interest}>
                <Chip dashed>{interest}</Chip>
              </li>
            ))}
          </ul>
          <div
            className="animate-rise mt-8 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "0.6s" }}
          >
            <Button href="#projects">View my projects</Button>
            <Button href="#contact" variant="outline">
              Let&apos;s talk
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
