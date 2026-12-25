import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { siteUrl } from "./siteUrl";

/** A page's title, description and share card, written once so no page forgets a part of it. */
export function pageMeta(title: string, description: string | undefined, path: string): Metadata {
  const full = `${title} · ${profile.name}`;
  const text = description || profile.tagline;
  const url = `${siteUrl}${path}`;
  const image = `${siteUrl}/og.png`;
  return {
    title: full,
    description: text,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: profile.name,
      title: full,
      description: text,
      url,
      images: [{ url: image, width: 1200, height: 630, alt: profile.name }],
    },
    twitter: { card: "summary_large_image", title: full, description: text, images: [image] },
  };
}

/**
 * A static export refuses a dynamic route with no pages at all, and a list can be empty: no posts yet,
 * say. This name stands in for "none"; its page is the 404.
 */
export const NONE = "_none";

export function orNone<T>(params: T[], none: T): T[] {
  return params.length > 0 ? params : [none];
}
