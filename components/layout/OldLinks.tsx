"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** The site used to be one page with everything behind a hash. Links to those places still work. */
const OLD: [RegExp, (id: string) => string][] = [
  [/^#project-(.+)$/, (id) => `/projects/${id}/`],
  [/^#post-(.+)$/, (id) => `/posts/${id}/`],
  [/^#room-(.+)$/, (id) => `/hobbies/${id}/`],
  [/^#posts-all$/, () => "/posts/"],
  [/^#moments(-all)?$/, () => "/certificates/"],
  [/^#(about|toolkit|journey|training)$/, () => "/about/"],
  [/^#cp$/, () => "/problem-solving/"],
];

export function OldLinks() {
  const router = useRouter();
  useEffect(() => {
    for (const [pattern, to] of OLD) {
      const match = pattern.exec(window.location.hash);
      if (match) return router.replace(to(match[1] ?? ""));
    }
  }, [router]);
  return null;
}
