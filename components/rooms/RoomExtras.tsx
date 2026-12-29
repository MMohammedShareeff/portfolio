import Image from "next/image";
import { FileText } from "lucide-react";
import { Split } from "@/components/ui/Split";
import { TextLink } from "@/components/ui/TextLink";
import { VideoGrid } from "@/components/ui/VideoGrid";
import { platforms } from "@/content/platforms";
import type { Room } from "@/content/rooms";
import { cn } from "@/lib/cn";
import { designHashFor, isPdf } from "@/lib/documents";
import { dayOf, readStats } from "@/lib/stats/read";

/** Whatever a room has beyond its introduction. Each part appears only once it has been filled in. */
export function RoomExtras({ room }: { room: Room }) {
  return (
    <>
      {room.football && room.football.players.length > 0 ? <Formation {...room.football} /> : null}
      {room.chess ? <Chess {...room.chess} /> : null}
      {room.puzzles && room.puzzles.kinds.length + room.puzzles.bests.length > 0 ? (
        <Puzzles {...room.puzzles} />
      ) : null}
      {room.design && room.design.videos.length > 0 ? (
        <section aria-labelledby="videos" className="wrap pt-18 last:pb-18">
          <h2 id="videos" className="font-display text-h2 font-bold">
            Videos
          </h2>
          <VideoGrid videos={room.design.videos} />
        </section>
      ) : null}
      {room.design && room.design.pieces.length > 0 ? <Gallery {...room.design} /> : null}
      {room.design && room.design.files.length > 0 ? <Files {...room.design} /> : null}
    </>
  );
}

/** The board: positions, never real players or clubs, and the runs the shape is built around. */
function Formation({ formation, players, runs, bars }: NonNullable<Room["football"]>) {
  const line = "stroke-white/35";
  return (
    <section aria-labelledby="formation" className="wrap py-18">
      <Split
        id="formation"
        title={`${formation} on the board`}
        aside={
          <>
            {runs.length > 0 ? (
              <ul className="mt-5 space-y-2 text-muted">
                {runs.map((run) => (
                  <li key={run.label}>{run.label}</li>
                ))}
              </ul>
            ) : null}
            {bars.map((bar) => (
              <div key={bar.label} className="mt-5">
                <p className="flex justify-between gap-4 font-semibold">
                  {bar.label} <span className="tabular-nums">{bar.value}</span>
                </p>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-gold"
                    style={{ width: `${Math.max(0, Math.min(100, (bar.value / bar.max) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </>
        }
      >
        <div className="relative mx-auto aspect-[3/4] w-full max-w-130 overflow-hidden rounded-(--radius-card) bg-board">
          <svg
            aria-hidden="true"
            viewBox="0 0 300 400"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <g className={line} strokeWidth={2}>
              <path d="M12 12h276v376H12zM12 200h276M70 12v58h160V12M70 388v-58h160v58M114 12v22h72V12M114 388v-22h72v22" />
              <circle cx={150} cy={200} r={38} />
            </g>
            {runs.map((run) => (
              <path
                key={run.label}
                d={`M${run.from.x * 3} ${run.from.y * 4}Q${run.from.x * 3} ${run.to.y * 4} ${run.to.x * 3} ${run.to.y * 4}`}
                pathLength={1}
                className="draw stroke-gold"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
            ))}
            {runs.map((run) => (
              <circle
                key={run.label}
                cx={run.to.x * 3}
                cy={run.to.y * 4}
                r={6}
                className="fill-gold"
              />
            ))}
          </svg>
          <ul aria-label="Positions">
            {players.map((player, index) => (
              <li
                key={`${player.label}-${index}`}
                style={{ left: `${player.x}%`, top: `${player.y}%` }}
                className="absolute flex h-10 w-10 -translate-1/2 items-center justify-center rounded-full bg-white text-[0.8125rem] font-bold text-[#0b2545]"
              >
                {player.label}
              </li>
            ))}
          </ul>
        </div>
      </Split>
    </section>
  );
}

function Chess({ working, games }: NonNullable<Room["chess"]>) {
  const stats = readStats("chesscom");
  const speeds = (["rapid", "blitz", "bullet"] as const).flatMap((speed) =>
    stats.ratings?.[speed] ? [[speed, stats.ratings[speed]] as const] : [],
  );
  return (
    <>
      <section aria-label="Ratings" className="bg-band">
        <dl className="wrap flex flex-wrap gap-x-16 gap-y-7 py-11">
          {speeds.map(([speed, rating]) => (
            <div key={speed} className="flex flex-col-reverse">
              <dt className="mt-2 font-semibold text-band-ink">{speed} rating</dt>
              <dd className="font-display text-[clamp(2.75rem,5vw,4rem)] leading-none font-bold text-band-strong">
                {rating}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-label="On chess.com" className="wrap py-14">
        {working ? (
          <p className="max-w-(--container-prose) text-lead">
            <strong>Working on:</strong> {working}
          </p>
        ) : null}
        <p className="mt-2 text-ui text-muted">From chess.com, {dayOf(stats.updatedAt)}.</p>
        <TextLink href={platforms.chesscom.profileUrl} external>
          Play me on chess.com
        </TextLink>
        {games.length > 0 ? (
          <ul className="mt-8 border-t border-line">
            {games.map((game) => (
              <li key={game.title} className="border-b border-line py-6">
                <h2 className="font-display text-[1.375rem] font-bold">{game.title}</h2>
                <p className="font-semibold text-link">{game.line}</p>
                <p className="mt-2 max-w-(--container-prose) text-muted">{game.why}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </>
  );
}

function Puzzles({ kinds, bests }: NonNullable<Room["puzzles"]>) {
  return (
    <section aria-labelledby="bests" className="wrap py-18">
      <Split id="bests" title={bests.length > 0 ? "Times to beat" : "What I solve"}>
        {bests.length > 0 ? (
          <dl className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3">
            {bests.map((best) => (
              <div key={best.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1.5 font-semibold text-muted">{best.label}</dt>
                <dd className="font-display text-[2.5rem] leading-none font-bold">{best.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {kinds.length > 0 ? (
          <p className={cn("text-lead", bests.length > 0 && "mt-8")}>{kinds.join(", ")}</p>
        ) : null}
      </Split>
    </section>
  );
}

function Gallery({ pieces }: NonNullable<Room["design"]>) {
  return (
    <section aria-labelledby="gallery" className="wrap py-18">
      <h2 id="gallery" className="font-display text-h2 font-bold">
        Pictures
      </h2>
      <ul className="mt-8 gap-6 sm:columns-2 lg:columns-3">
        {pieces.map((piece) => (
          <li key={piece.file} className="mb-6 break-inside-avoid">
            <a
              href={designHashFor(piece.file)}
              className="lift block overflow-hidden rounded-(--radius-card) bg-surface"
            >
              <Image
                src={piece.file}
                alt={`${piece.title || "Design"}, open full size`}
                width={1200}
                height={1500}
                className="h-auto w-full"
              />
              {piece.title ? (
                <span className="block px-5 py-4">
                  <span className="block font-bold">{piece.title}</span>
                  <span className="text-ui text-muted">{piece.kind}</span>
                </span>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Presentations and other documents. A PDF opens in the viewer; anything else is a download. */
function Files({ files }: NonNullable<Room["design"]>) {
  return (
    <section aria-labelledby="files" className="wrap py-18">
      <h2 id="files" className="font-display text-h2 font-bold">
        Files
      </h2>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {files.map((entry) => {
          const pdf = isPdf(entry.file);
          const type = entry.file.slice(entry.file.lastIndexOf(".") + 1).toUpperCase();
          return (
            <li key={entry.file}>
              <a
                href={pdf ? designHashFor(entry.file) : entry.file}
                download={pdf ? undefined : ""}
                className="lift flex h-full flex-col overflow-hidden rounded-(--radius-card) bg-surface"
              >
                {entry.cover ? (
                  <Image
                    src={entry.cover}
                    alt=""
                    width={800}
                    height={600}
                    className="aspect-[4/3] w-full object-cover object-top"
                  />
                ) : (
                  <span className="flex aspect-[4/3] items-center justify-center bg-board text-gold">
                    <FileText aria-hidden="true" className="h-14 w-14" strokeWidth={1.5} />
                  </span>
                )}
                <span className="flex flex-1 flex-col px-5 py-4">
                  <span className="font-bold">{entry.title}</span>
                  <span className="text-ui text-muted">
                    {[entry.kind, type].filter(Boolean).join(", ")}
                  </span>
                  <span className="mt-auto pt-3 font-bold text-link">
                    {pdf ? "Open" : "Download"}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
