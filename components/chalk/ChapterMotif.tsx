import { chalkStrokeFor, type ChalkTone } from "./chalk-base";

/**
 * The motif behind each chapter (T-093), and the moment it arrives (T-094).
 *
 * **One drawing per chapter, in the chapter's own language.** The owner's words: "rather than
 * icons, a special theme for each part — something in the background, a representative
 * illustration". So chapter 4 gets brackets and a rising rating line, the journey gets a route with
 * stations, the moments get a trophy, and "Off the pitch" gets the ball, the knight and the puzzle
 * piece together. They are the same chalk vocabulary as the rest of the site, not clip art.
 *
 * **It draws itself as the chapter arrives, then settles.** Every stroke carries `pathLength={1}`,
 * which normalises its length so one CSS rule can animate `stroke-dashoffset` from 1 to 0 whatever
 * the shape — that is the drawing. The animation is scroll-driven (`.chapter-motif` in
 * `globals.css`), so it needs no JavaScript, cannot get stuck part-way, and is skipped entirely
 * under `prefers-reduced-motion` and in browsers without view timelines, where the motif simply
 * sits there finished. Same reasoning as D31.
 *
 * **It must never compete with the content.** It is `aria-hidden`, it sits behind everything at low
 * opacity, it is clipped by its section, and it is large and sparse rather than detailed: two or
 * three strokes, following section 7's "at most 3-4 chalk elements per viewport".
 */
export function ChapterMotif({ id, tone = "line" }: { id: string; tone?: ChalkTone }) {
  const motif = MOTIFS[id];
  if (!motif) return null;

  const stroke = chalkStrokeFor(tone);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      className={`chapter-motif pointer-events-none absolute h-[22rem] w-[22rem] md:h-[30rem] md:w-[30rem] ${motif.place}`}
      focusable="false"
    >
      <g {...stroke} strokeWidth={2.2}>
        {motif.paths.map((d, index) => (
          <path
            key={index}
            d={d}
            pathLength={1}
            data-draw=""
            // Each stroke starts a little after the one before, so the drawing reads as a hand
            // moving rather than everything appearing at once.
            style={{ animationDelay: `${index * 0.12}s` }}
          />
        ))}
        {motif.dots?.map(([cx, cy], index) => (
          <circle key={`dot-${index}`} cx={cx} cy={cy} r={3.4} fill="currentColor" stroke="none" />
        ))}
      </g>
    </svg>
  );
}

type Motif = {
  /** Where it sits in the chapter. Alternating sides keeps the page from leaning one way. */
  place: string;
  paths: string[];
  dots?: [number, number][];
};

/**
 * `place` alternates left and right down the page, and every motif is pushed partly off its own
 * edge so it reads as something drawn across the board rather than a sticker centred in a box.
 */
const MOTIFS: Record<string, Motif> = {
  /**
   * Who I am: a person, and a line signed underneath (T-158).
   *
   * This was a centre circle inside a boundary box, which is a **pitch** — and a pitch behind the
   * paragraph where somebody introduces himself says nothing about the paragraph. The owner's rule
   * in section 7 is that a background gesture is representative of its own chapter or it does not
   * exist. A pitch belongs where football is the subject, and that is the football room, which now
   * draws a whole one.
   */
  about: {
    place: "-right-24 top-8",
    paths: [
      "M100 36a26 26 0 1 0 0 52a26 26 0 1 0 0-52",
      "M48 158c0-29 23-52 52-52s52 23 52 52",
      "M42 182c20-7 40 7 60 0s38-9 56-2",
    ],
  },
  /**
   * My toolkit: a toolbox (T-158).
   *
   * The formation of dots and curves that was here read as a football diagram behind a chapter
   * about languages and frameworks. The chapter's eyebrow is "the squad", but the *chapter* is the
   * toolkit, and the drawing follows the chapter rather than the pun.
   */
  toolkit: {
    place: "-left-28 bottom-0",
    paths: [
      "M78 84V70a22 22 0 0 1 44 0v14",
      "M26 84h148v88H26z",
      "M26 114h148",
      "M90 104h20v20H90z",
    ],
  },
  // Set pieces: the corner arc and the ball's curve into the box.
  projects: {
    place: "-right-20 bottom-4",
    paths: [
      "M20 20a40 40 0 0 1 40 40",
      "M30 30C80 55 120 100 150 170",
      "M120 160l34 12M154 172l-10-32",
    ],
  },
  // Problem solving: brackets, and a rating line climbing between them.
  cp: {
    place: "-left-20 top-6",
    paths: [
      "M60 40C30 40 30 95 20 100C30 105 30 160 60 160",
      "M140 40c30 0 30 55 40 60c-10 5-10 55-40 60",
      "M50 130C70 120 80 135 100 105s20-30 50-55",
    ],
  },
  // The route: the road itself, with the stations along it.
  journey: {
    place: "-right-24 top-10",
    paths: ["M10 140C50 140 60 60 100 60s50 80 90 80"],
    dots: [
      [10, 140],
      [100, 60],
      [190, 140],
    ],
  },
  // Silverware: a trophy on its plinth.
  moments: {
    place: "-left-24 bottom-2",
    paths: [
      "M70 40h60v30a30 30 0 0 1-60 0z",
      "M70 48H52a16 16 0 0 0 18 18M130 48h18a16 16 0 0 1-18 18",
      "M100 100v24M78 140h44l-6-16H84z",
      "M66 150h68",
    ],
  },
  // Off the pitch: the ball, the knight's move, the puzzle notch.
  training: {
    place: "-right-16 top-8",
    paths: [
      "M40 60a28 28 0 1 0 0 56a28 28 0 1 0 0-56",
      "M40 70l18 13-7 21H29l-7-21z",
      "M100 160v-40h40",
      "M150 60h40v26a10 10 0 0 1 0 20v26h-40",
    ],
    dots: [
      [100, 160],
      [140, 120],
    ],
  },
  // Final whistle: the whistle, and the two short blasts.
  contact: {
    place: "-left-20 top-12",
    paths: [
      "M50 90h54a22 22 0 1 1 0 44H72a22 22 0 0 1-22-22z",
      "M50 100H30a8 8 0 0 0 0 16h20",
      "M140 70c14-6 22-4 30 2M150 96c16-2 24 2 30 10",
    ],
  },
};
