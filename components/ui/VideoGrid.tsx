import type { Video } from "@/lib/video";
import { VideoPlayer } from "./VideoPlayer";

export function VideoGrid({ videos }: { videos: Video[] }) {
  return (
    <ul className="mt-8 grid items-start gap-6 sm:grid-cols-2">
      {videos.map((video, index) => (
        <li key={index} className="overflow-hidden rounded-(--radius-card) bg-surface">
          <VideoPlayer video={video} />
          <p dir="auto" className="px-5 py-4 text-left font-bold">
            {video.title}
          </p>
        </li>
      ))}
    </ul>
  );
}
