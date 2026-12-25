import type { Metadata } from "next";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

const ROUTE = "M40 240C180 260 240 90 380 120S560 230 786 62";

export default function NotFound() {
  return (
    <Shell>
      <section className="bg-board text-center text-white">
        <div className="wrap pt-6 pb-18">
          <svg
            aria-hidden="true"
            viewBox="0 0 900 300"
            fill="none"
            className="mx-auto block w-full max-w-225"
          >
            <path
              d="M640 20V280"
              className="stroke-white/40"
              strokeWidth={4}
              strokeDasharray="4 14"
              strokeLinecap="round"
            />
            <path
              d={ROUTE}
              pathLength={1}
              className="draw"
              stroke="#fff"
              strokeWidth={7}
              strokeLinecap="round"
              style={{ animationDuration: "1s" }}
            />
            <circle
              r={20}
              fill="var(--gold)"
              className="run"
              style={{ offsetPath: `path("${ROUTE}")` }}
            />
          </svg>
          <h1 className="mt-4 font-display text-[clamp(3.5rem,9vw,7rem)] leading-none font-bold tracking-[-0.04em]">
            Offside
          </h1>
          <p className="mt-4 mb-7 text-lead text-on-board">
            This page doesn&apos;t exist, or it moved.
          </p>
          <Button href="/" page>
            Back to the home page
          </Button>
        </div>
      </section>
    </Shell>
  );
}
