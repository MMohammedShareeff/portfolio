"use client";

import dynamic from "next/dynamic";

/**
 * The road between chapters, loaded after the page is interactive (T-148).
 *
 * **Why it is split off.** `ChapterConnector` is the last component on the page that uses Framer
 * Motion, and Framer is about a third of the initial JavaScript. The road is decoration: it is
 * `aria-hidden`, it carries nothing the heading beside it does not say, and it only means anything
 * once you start scrolling (D16, D31). So it has no business blocking the first paint.
 *
 * `ssr: false` because the connector renders at `opacity: 0` until its gap is reached, so there is
 * nothing to put in the HTML anyway — and it keeps Framer out of the server payload as well as out
 * of the initial bundle. The reserved height comes from the placeholder below, so nothing shifts
 * when the real thing arrives.
 *
 * The seven legs share one chunk, so this costs one request, after hydration, for all of them.
 */
const Connector = dynamic(() => import("./ChapterConnector").then((m) => m.ChapterConnector), {
  ssr: false,
  // The same height the connector occupies, so the page does not jump when it loads.
  loading: () => <div aria-hidden="true" className="h-[50vh] min-h-80" />,
});

export function ChapterConnectorLazy(props: {
  fromNumber: number;
  stepNumber: number;
  label: string;
  flip?: boolean;
}) {
  return <Connector {...props} />;
}
