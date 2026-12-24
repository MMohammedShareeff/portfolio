import type { Metadata } from "next";
import { Studio } from "@/components/studio/Studio";

/**
 * The content editor, at /studio on the live site.
 *
 * The page itself is public, because a static host cannot hide one, but it holds nothing: content
 * loads only after GitHub accepts the owner's key, and only that key can publish. It is kept out of
 * search engines and nothing on the site links to it.
 */
export const metadata: Metadata = {
  title: "Portfolio editor",
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  return <Studio />;
}
