"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { videoSource, type Video } from "@/lib/video";
import { cn } from "@/lib/cn";

/**
 * One video. A hosted one shows its picture first and loads the player when it is pressed, so a page
 * of videos stays quick and YouTube is not contacted for a player nobody asked for.
 */
export function VideoPlayer({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  const source = videoSource(video);
  if (!source) return null;

  if (source.type === "file") {
    return (
      <video
        controls
        playsInline
        preload="metadata"
        poster={video.poster}
        aria-label={video.title}
        className="block max-h-[40rem] w-full bg-black"
      >
        {/* The fragment makes phones show the first moment instead of an empty box. */}
        <source src={video.poster ? source.src : `${source.src}#t=0.1`} />
      </video>
    );
  }

  const shape = source.type === "embed" && source.tall ? "aspect-[4/5]" : "aspect-video";
  if (source.type === "embed" && playing) {
    return (
      <iframe
        src={source.src}
        title={video.title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className={cn("block w-full bg-black", shape)}
      />
    );
  }

  const poster = video.poster ?? (source.type === "embed" ? source.poster : undefined);
  const face = (
    <>
      {poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={poster}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}
      <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-full bg-gold text-on-gold">
        <Play aria-hidden="true" className="ml-1 h-7 w-7 fill-current" />
      </span>
    </>
  );
  const box = cn(
    "relative flex w-full items-center justify-center overflow-hidden bg-board",
    shape,
  );

  return source.type === "link" ? (
    <a
      href={source.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Watch ${video.title}, opens in a new tab`}
      className={box}
    >
      {face}
    </a>
  ) : (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play ${video.title}`}
      className={box}
    >
      {face}
    </button>
  );
}
