import { asset } from "./asset";

/** A video on the site: a link to where it is hosted, or a file of its own. */
export type Video = { title: string; link?: string; file?: string; poster?: string };

/** Puts the base path in front of the files, for content read from JSON. */
export const withAssets = (video: Video): Video => ({
  ...video,
  file: video.file ? asset(video.file) : undefined,
  poster: video.poster ? asset(video.poster) : undefined,
});

export type VideoSource =
  | { type: "file"; src: string }
  | { type: "embed"; src: string; poster?: string; tall: boolean }
  | { type: "link"; href: string };

/** Works out how a video can be played. A site we cannot embed gets a plain link instead. */
export function videoSource({ link, file }: Pick<Video, "link" | "file">): VideoSource | null {
  if (file) return { type: "file", src: file };
  if (!link) return null;

  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.replace(/^(www|m|music)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const named = ["shorts", "embed", "live"].includes(parts[0]);
    const id = host === "youtu.be" ? parts[0] : named ? parts[1] : url.searchParams.get("v");
    if (id && /^[\w-]{11}$/.test(id)) {
      return {
        type: "embed",
        src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
        poster: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        tall: parts[0] === "shorts",
      };
    }
  }

  if (host === "vimeo.com" && /^\d+$/.test(parts[0] ?? "")) {
    // An unlisted Vimeo video carries its key as a second part.
    const key = /^\w+$/.test(parts[1] ?? "") ? `&h=${parts[1]}` : "";
    return {
      type: "embed",
      src: `https://player.vimeo.com/video/${parts[0]}?autoplay=1${key}`,
      tall: false,
    };
  }

  return { type: "link", href: link };
}
