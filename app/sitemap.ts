import type { MetadataRoute } from "next";
import { moments } from "@/content/moments";
import { posts } from "@/content/posts";
import { projects } from "@/content/projects";
import { rooms } from "@/content/rooms";
import { menu } from "@/content/sections";
import { siteUrl } from "@/lib/siteUrl";

export const dynamic = "force-static";

/** Every page a visitor can reach. The editor is deliberately absent. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...menu.map((link) => link.href),
    ...projects.map((project) => `/projects/${project.slug}/`),
    ...posts.map((post) => `/posts/${post.slug}/`),
    ...rooms.flatMap((room) => [
      `/hobbies/${room.id}/`,
      ...(room.design?.albums ?? []).map((album) => `/hobbies/${room.id}/${album.slug}/`),
    ]),
    ...(moments.length > 0 ? ["/certificates/"] : []),
  ];
  return paths.map((path) => ({ url: `${siteUrl}${path}`, lastModified: new Date() }));
}
