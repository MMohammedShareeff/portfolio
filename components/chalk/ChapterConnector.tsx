"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * One leg of the road between two chapters (CLAUDE.md section 7, decisions D16 and D17).
 *
 * Each leg is driven entirely by how far you have scrolled through the gap it sits in:
 *
 *   1. it fades in as the gap reaches the screen,
 *   2. the dashed route draws itself from the station you are leaving toward the next one, with a
 *      gold ball running along the head of the line,
 *   3. the arrowhead lands and the destination station drops into place with its number and an
 *      "up next" note,
 *   4. the whole thing fades out as the next chapter takes the screen.
 *
 * The legs are built to read as one continuous road (D17):
 *
 *   - every leg is labelled with the station it comes **from** as well as the one it goes **to**,
 *     so the numbers run 1 to 2, 2 to 3, 3 to 4 down the page;
 *   - consecutive legs alternate direction, so a leg that ends on the right is followed by one
 *     that starts on the right at the same horizontal position;
 *   - dashed stubs run off the top and bottom edges on exactly those positions, so the road looks
 *     like it passes behind the section between the two legs rather than stopping and restarting;
 *   - the station you came from is already filled gold when the leg appears, because you have
 *     been there.
 *
 * Colour note: `--chalk` is white at low opacity and only reads on the dark board bands. This
 * sits on the page background, so the route uses `--line` and the travelled part uses `--gold`.
 *
 * Under prefers-reduced-motion the finished state is shown and nothing is scroll-linked.
 */

const VIEW_W = 1200;
const VIEW_H = 420;

const START = { x: 70, y: 60 };
const END = { x: 1126, y: 352 };

/** A long sweep descending left to right, ending pointed into the next chapter. */
const ROUTE = "M70 60C300 38 418 176 620 210S932 250 1126 352";
const ARROW = "M1126 352l-34-2M1126 352l-2-33";
/** The road continuing off the top and bottom edges, behind the sections. */
const STUB_IN = "M70 0V34";
const STUB_OUT = "M1126 388V420";

export function ChapterConnector({
  fromNumber,
  stepNumber,
  label,
  flip = false,
}: {
  /** The chapter this leg leaves behind. */
  fromNumber: number;
  /** The chapter this leg leads to. */
  stepNumber: number;
  /** That chapter's name. */
  label: string;
  /** Mirror the sweep, so this leg starts where the previous one ended. */
  flip?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  // Every transform is created unconditionally, so hook order never changes. Reduced motion is
  // handled by passing plain numbers to style instead of these values.
  const fade = useTransform(scrollYProgress, [0, 0.18, 0.82, 1], [0, 1, 1, 0]);
  const drawn = useTransform(scrollYProgress, [0.2, 0.74], [0, 1], { clamp: true });
  const routeOffset = useTransform(drawn, (value) => 1 - value);
  // A zero-length dash with a round cap renders as a dot, so this rides the head of the line.
  const ballOffset = useTransform(drawn, (value) => -value);
  const ballFade = useTransform(scrollYProgress, [0.2, 0.26, 0.72, 0.78], [0, 1, 1, 0]);
  const arrival = useTransform(scrollYProgress, [0.62, 0.78], [0, 1], { clamp: true });
  // The destination station drops in and settles rather than simply appearing.
  const arrivalScale = useTransform(arrival, [0, 0.7, 1], [0.5, 1.12, 1]);

  const opacity = reduced ? 1 : fade;
  const arrivalOpacity = reduced ? 1 : arrival;
  const startX = flip ? VIEW_W - START.x : START.x;
  const endX = flip ? VIEW_W - END.x : END.x;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative flex min-h-[46vh] items-center justify-center px-4 md:min-h-[58vh]"
    >
      {/* The label is positioned against this box, which matches the svg exactly, so it cannot
          drift away from the station it names on wide screens. */}
      <div className="relative w-full max-w-(--container-content)">
        <motion.svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="w-full" style={{ opacity }}>
          <g transform={flip ? `translate(${VIEW_W},0) scale(-1,1)` : undefined}>
            {/* The road arriving from the chapter above and leaving toward the one below. */}
            <path
              d={STUB_IN}
              fill="none"
              stroke="var(--line)"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray="14 20"
            />
            <path
              d={STUB_OUT}
              fill="none"
              stroke="var(--line)"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray="14 20"
            />

            {/* The route itself, dashed and not yet walked. */}
            <path
              d={ROUTE}
              fill="none"
              stroke="var(--line)"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray="14 20"
            />

            {/* The part already travelled, redrawn solid in gold. */}
            <motion.path
              d={ROUTE}
              fill="none"
              stroke="var(--gold)"
              strokeWidth={5}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              style={{ strokeDashoffset: reduced ? 0 : routeOffset }}
            />

            {/* The ball running along the head of the line. */}
            <motion.path
              d={ROUTE}
              fill="none"
              stroke="var(--gold)"
              strokeWidth={18}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="0.0001 1"
              style={{
                strokeDashoffset: reduced ? -1 : ballOffset,
                opacity: reduced ? 0 : ballFade,
              }}
            />

            <motion.path
              d={ARROW}
              fill="none"
              stroke="var(--gold)"
              strokeWidth={5}
              strokeLinecap="round"
              style={{ opacity: arrivalOpacity }}
            />
          </g>

          {/* Stations sit outside the mirrored group, so numbers are never drawn backwards. */}

          {/* Where you came from: already gold, because you have been there. */}
          <g>
            <circle cx={startX} cy={START.y} r={20} fill="var(--gold)" />
            <text
              x={startX}
              y={START.y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--on-gold)"
              className="font-display text-[20px] font-bold"
            >
              {fromNumber}
            </text>
          </g>

          {/* Where you are going: lands when the route reaches it. */}
          <motion.g
            style={{
              opacity: arrivalOpacity,
              scale: reduced ? 1 : arrivalScale,
              transformBox: "fill-box",
              transformOrigin: "center",
            }}
          >
            <circle cx={endX} cy={END.y} r={26} fill="var(--gold)" />
            <text
              x={endX}
              y={END.y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--on-gold)"
              className="font-display text-[26px] font-bold"
            >
              {stepNumber}
            </text>
          </motion.g>
        </motion.svg>

        {/* The destination name, in HTML so it uses the real type scale rather than SVG units.
            "up next" stays a small Caveat note and the chapter name carries the weight at
            chapter-title size, so it is readable at a glance beside the station. */}
        <motion.div
          style={{ opacity: arrivalOpacity }}
          className={`absolute top-[64%] ${flip ? "left-[9%] text-left" : "right-[9%] text-right"}`}
        >
          <p className="font-chalk leading-none text-chalk text-muted md:text-chalk-lg">up next</p>
          <p className="mt-1 font-display text-h2 font-bold text-ink md:text-h2-lg">{label}</p>
        </motion.div>
      </div>
    </div>
  );
}
