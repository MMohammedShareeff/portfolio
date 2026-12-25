import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { ChalkArrow } from "@/components/chalk/ChalkArrow";
import { PitchLines } from "@/components/chalk/PitchLines";
import { HeroPlay } from "@/components/chalk/HeroPlay";
import { chapterByKind } from "@/content/chapters";
import { profile } from "@/content/profile";

/**
 * T-040. The board band at the top of the page, reworked at T-150 and pared back at T-154.
 *
 * This is a **server component**: the load sequence from CLAUDE.md section 9 runs on CSS
 * keyframes, not Framer Motion, so the hero costs no client JavaScript, counts toward the LCP
 * immediately, and stays readable if the JavaScript never arrives.
 *
 * **What is here, after T-154:** the photo, the name, the title, the tagline and two buttons. The
 * owner removed the "THE GAME PLAN" eyebrow and the four dashed interest pills. Both were saying
 * something the page says better a few seconds later — the pills name the four rooms that chapter 7
 * is made of, and the tagline already lists the same four interests in a sentence — so the hero now
 * carries only what nothing else can: who this is and what they do.
 *
 * **The timing is the budget** (T-091). Each step is `rise`, 0.5s, on even 100ms delays, so the
 * sequence ends at the last delay plus 0.5s. With two steps removed the ladder is **recut, not
 * left with gaps**: 0.1 to 0.5, ending at **1.0s**, inside section 9's 1.2s. Even steps are what
 * makes it read as one movement rather than five.
 *
 * **The photo is a circle with a gold ring** (T-153), which is what decision D7 specified. T-150's
 * squircle with an offset gold block was an attempt at something more modern; the owner saw it and
 * said it looked bad, so the simplest version won, as section 17's second question asks it to.
 *
 * **`object-top` is the crop rule** (T-154). It only bites on a *portrait* source, where a square
 * `object-cover` crop overflows vertically and centring it eats the headroom above the face first —
 * which is what the owner saw. It is kept rather than removed because it is the right default for
 * any portrait and costs nothing on a landscape one, where the overflow is horizontal and this has
 * no effect at all.
 *
 * **The disc is `bg-white`, not `bg-tint`** (T-155). The photo is a **cut-out with a fully
 * transparent background**, so whatever sits behind it is what fills the circle, and a token that
 * changes with the theme would give the portrait two different backdrops: pale blue in light mode
 * and, worse, a deep navy in dark mode that dark hair sinks into. White is the same in both, which
 * is the same reasoning D34 uses for brand marks, and CLAUDE.md section 10 requires an image with
 * transparency to be readable on both backgrounds. If the photo ever gains its own opaque
 * background this can go back to `bg-tint`, which is only ever a loading colour for an opaque image.
 *
 * **One background gesture, and it is the board itself** (T-154). The X and O that floated low on
 * the left were markers for a play nobody was drawing. The pitch markings stay because they are the
 * tactics board this whole site is themed on (D4), which is as representative as the opening gets.
 *
 * **The one moment** is `HeroPlay`: as the text lands, the ball runs a chalk route up to the photo.
 */
export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="top-heading"
      className="relative overflow-hidden bg-board text-on-board"
    >
      <PitchLines
        size={560}
        className="pointer-events-none absolute -top-16 -right-28 opacity-50"
      />
      <HeroPlay className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block" />

      <div className="relative mx-auto grid max-w-(--container-content) gap-10 px-4 py-16 md:py-24 lg:grid-cols-[1fr_auto] lg:items-center">
        {/* Above the text until lg: at tablet widths the two do not fit side by side. */}
        <div className="order-first flex items-center justify-center gap-4 lg:order-last">
          <div
            className="animate-rise flex max-w-[11rem] flex-col items-end text-right"
            style={{ animationDelay: "0.5s" }}
          >
            <p className="font-chalk text-chalk text-gold md:text-chalk-lg">{profile.photoNote}</p>
            {/* Aimed at the photo, which is to its right. The arrow is the component's job, so the
                words beside it never have to carry a direction. */}
            <ChalkArrow size={96} className="mt-1 opacity-80" />
          </div>

          <Image
            src={profile.photo}
            alt={profile.photoAlt}
            width={400}
            height={400}
            priority
            sizes="(max-width: 768px) 70vw, 340px"
            className="animate-ring-in h-48 w-48 shrink-0 rounded-full border-4 border-gold bg-white object-cover object-top md:h-64 md:w-64 lg:h-[340px] lg:w-[340px]"
          />
        </div>

        <div>
          <h1
            id="top-heading"
            className="animate-rise font-display text-display font-bold md:text-display-lg"
            style={{ animationDelay: "0.1s" }}
          >
            {profile.name}
          </h1>
          <p
            className="animate-rise mt-3 font-display text-h2 font-bold text-gold md:text-h2-lg"
            style={{ animationDelay: "0.2s" }}
          >
            {profile.title}
          </p>
          <p
            className="animate-rise mt-4 max-w-(--container-prose) text-body md:text-body-lg"
            style={{ animationDelay: "0.3s" }}
          >
            {profile.tagline}
          </p>
          <div
            className="animate-rise mt-8 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "0.4s" }}
          >
            {chapterByKind("projects") ? <Button href="#projects">View my projects</Button> : null}
            {chapterByKind("contact") ? (
              <Button href="#contact" variant="outline">
                Let&apos;s talk
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
