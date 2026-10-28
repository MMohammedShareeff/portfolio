import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Studio } from "@/components/studio/Studio";
import { studioEnabled } from "@/lib/studio/files";

/**
 * The content studio (T-123, CLAUDE.md section 19 and decision D23).
 *
 * Not part of the one long page (D1): it is a tool, it is `noindex`, and nothing on the site links
 * to it. In production it answers 404, which is also what the two API routes do, so a deployed
 * build has no content editor at all.
 *
 * Run it with `pnpm dev` and open http://localhost:3000/studio.
 */
export const metadata: Metadata = {
  title: "Content studio",
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  if (!studioEnabled()) notFound();
  return <Studio />;
}
