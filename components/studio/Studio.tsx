"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Loader2, LogOut, Rocket } from "lucide-react";
import { CollectionEditor } from "./CollectionEditor";
import { Connect } from "./Connect";
import { UploadsContext, type UploadResult } from "./uploads";
import { Mark } from "@/components/brand/Mark";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/cn";
import {
  buildState,
  loadContent,
  publish,
  type BuildState,
  type Connection,
  type Content,
} from "@/lib/studio/github";
import { collections, type UploadTarget } from "@/lib/studio/schema";
import { forgetConnection, savedConnection } from "@/lib/studio/session";
import { prepareUpload } from "@/lib/studio/upload";
import { validateCollection, type Json } from "@/lib/studio/validate";

type Phase =
  | { kind: "starting" }
  | { kind: "locked"; notice?: string }
  | { kind: "open"; connection: Connection; content: Content };

/** The content editor: unlock it with a GitHub key, change anything, publish it all at once. */
export function Studio() {
  const [phase, setPhase] = useState<Phase>({ kind: "starting" });

  useEffect(() => {
    let active = true;
    const saved = savedConnection();
    const load = saved ? loadContent(saved) : Promise.reject(new Error(""));
    load.then(
      (content) => active && setPhase({ kind: "open", connection: saved!, content }),
      (error: Error) => active && setPhase({ kind: "locked", notice: error.message }),
    );
    return () => {
      active = false;
    };
  }, []);

  if (phase.kind === "starting") {
    return (
      <p role="status" className="flex min-h-dvh items-center justify-center text-body text-muted">
        Opening the editor…
      </p>
    );
  }
  if (phase.kind === "locked") {
    return (
      <Connect
        notice={phase.notice}
        onConnected={(connection, content) => setPhase({ kind: "open", connection, content })}
      />
    );
  }
  return (
    <Editor
      connection={phase.connection}
      initial={phase.content}
      onLock={() => {
        forgetConnection();
        setPhase({ kind: "locked" });
      }}
    />
  );
}

type PublishState =
  | { kind: "idle" }
  | { kind: "publishing" }
  | { kind: "failed"; message: string }
  | { kind: "published"; sha: string; build: BuildState };

const BUILD_MESSAGE: Record<BuildState, string> = {
  waiting: "Published. The site is about to rebuild…",
  building: "Published. The site is rebuilding, which takes a couple of minutes…",
  live: "Your changes are live.",
  failed:
    "Published, but the rebuild failed, so the site still shows the old version. Open the Actions tab on GitHub to see why.",
  unknown: "Published. Your changes will be live in a few minutes.",
};

function Editor({
  connection,
  initial,
  onLock,
}: {
  connection: Connection;
  initial: Content;
  onLock: () => void;
}) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [current, setCurrent] = useState(collections[0].name);
  const [state, setState] = useState<PublishState>({ kind: "idle" });
  /** Files waiting for the next publish, and pictures of every file added in this visit. */
  const files = useRef(new Map<string, Blob>());
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const status = useMemo(
    () =>
      collections.map((collection) => ({
        collection,
        changed: JSON.stringify(draft[collection.name]) !== JSON.stringify(saved[collection.name]),
        errors: validateCollection(collection, draft[collection.name]),
      })),
    [draft, saved],
  );
  const changed = status.filter((entry) => entry.changed);
  const problems = status.reduce((sum, entry) => sum + entry.errors.length, 0);
  const publishing = state.kind === "publishing";

  useEffect(() => {
    if (changed.length === 0) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed.length]);

  // Follows the rebuild until it is over, then stops asking.
  const watching = state.kind === "published" ? state.sha : null;
  useEffect(() => {
    if (!watching) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const startedAt = Date.now();
    const check = async () => {
      let build = await buildState(connection, watching);
      if (!active) return;
      const over = build === "live" || build === "failed" || build === "unknown";
      if (!over && Date.now() - startedAt > 900_000) build = "unknown";
      setState((now) =>
        now.kind === "published" && now.sha === watching ? { ...now, build } : now,
      );
      if (build === "waiting" || build === "building") timer = setTimeout(check, 8000);
    };
    timer = setTimeout(check, 4000);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [connection, watching]);

  const add = useCallback(async (file: File, target: UploadTarget): Promise<UploadResult> => {
    const { path, blob, kind } = await prepareUpload(file, target);
    files.current.set(path, blob);
    setPreviews((now) => ({ ...now, [path]: URL.createObjectURL(blob) }));
    return { publicPath: path, kind };
  }, []);
  const uploads = useMemo(
    () => ({ add, preview: (path: string) => previews[path] ?? asset(path) }),
    [add, previews],
  );

  async function publishAll() {
    setState({ kind: "publishing" });
    const snapshot = draft;
    // A photo that was added and then taken out again is not worth committing.
    const used = JSON.stringify(changed.map((entry) => snapshot[entry.collection.name]));
    const pending = [...files.current].filter(([path]) => used.includes(JSON.stringify(path)));
    try {
      const sha = await publish(
        connection,
        changed.map(({ collection: { name } }) => ({
          name,
          before: saved[name],
          after: snapshot[name],
        })),
        pending.map(([path, blob]) => ({ path, blob })),
      );
      for (const [path] of pending) files.current.delete(path);
      setSaved(snapshot);
      setState({ kind: "published", sha, build: "waiting" });
    } catch (error) {
      setState({ kind: "failed", message: (error as Error).message });
    }
  }

  const active = status.find((entry) => entry.collection.name === current) ?? status[0];
  const rooms = Array.isArray(draft.rooms) ? (draft.rooms as { id?: string }[]) : [];

  const tool =
    "inline-flex h-11 w-11 items-center justify-center rounded-(--radius-btn) hover:bg-current/10";
  const tools = (
    <>
      <a
        href={asset("/")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="View the site"
        title="View the site"
        className={tool}
      >
        <ExternalLink aria-hidden="true" className="h-5 w-5" />
      </a>
      <ThemeToggle />
      <button
        type="button"
        aria-label="Lock the editor"
        title="Lock the editor"
        onClick={() => {
          if (changed.length && !window.confirm("Lock the editor and lose your changes?")) return;
          onLock();
        }}
        className={tool}
      >
        <LogOut aria-hidden="true" className="h-5 w-5" />
      </button>
    </>
  );

  return (
    <UploadsContext value={uploads}>
      <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="bg-foot text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
          <div className="flex items-center gap-3 px-6 pt-5 pb-3 lg:pt-6 lg:pb-5">
            <Mark className="h-8 w-10" />
            <h1 className="mr-auto font-display text-[1.125rem] font-bold">Editor</h1>
            <span className="flex lg:hidden">{tools}</span>
          </div>
          <nav aria-label="What to edit">
            <ul className="no-scrollbar flex gap-1 overflow-x-auto px-3.5 pb-4 lg:flex-col">
              {status.map(({ collection, changed: isChanged, errors }) => (
                <li key={collection.name} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setCurrent(collection.name)}
                    aria-current={collection.name === current ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between gap-3 rounded-(--radius-btn) px-3.5 text-left text-[1rem] font-semibold whitespace-nowrap",
                      collection.name === current
                        ? "bg-[#1b4f95]"
                        : "text-on-board hover:bg-white/10",
                    )}
                  >
                    {collection.title}
                    {errors.length || isChanged ? (
                      <span
                        className={cn(
                          "h-2.5 w-2.5 rounded-full",
                          errors.length ? "bg-[#ff8a8a]" : "bg-gold",
                        )}
                      >
                        <span className="sr-only">
                          {errors.length ? ", has something to fix" : ", changed"}
                        </span>
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-20 border-b border-line bg-surface">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 px-5 py-3.5 md:px-8">
              <p role="status" className="min-w-0 flex-[1_1_16rem] text-[1rem] font-semibold">
                {state.kind === "failed" ? (
                  <span className="text-danger">{state.message}</span>
                ) : publishing ? (
                  "Sending your changes to GitHub…"
                ) : problems > 0 ? (
                  <span className="text-danger">
                    {problems === 1 ? "1 thing" : `${problems} things`} to fix before you can
                    publish, in{" "}
                    {status
                      .filter((entry) => entry.errors.length)
                      .map((entry) => entry.collection.title)
                      .join(", ")}
                    .
                  </span>
                ) : changed.length > 0 ? (
                  `Not published yet: ${changed.map((entry) => entry.collection.title).join(", ")}.`
                ) : state.kind === "published" ? (
                  <span className={state.build === "failed" ? "text-danger" : "text-success"}>
                    {BUILD_MESSAGE[state.build]}
                  </span>
                ) : (
                  <span className="text-muted">Everything here is published.</span>
                )}
              </p>
              <span className="hidden lg:flex">{tools}</span>
              <Button
                onClick={publishAll}
                disabled={changed.length === 0 || problems > 0 || publishing}
                size="sm"
              >
                {publishing ? (
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                ) : (
                  <Rocket aria-hidden="true" className="h-4 w-4" />
                )}
                {publishing ? "Publishing…" : "Publish"}
              </Button>
            </div>
          </header>

          <fieldset disabled={publishing} className="min-w-0 px-5 py-7 md:px-8">
            <CollectionEditor
              key={active.collection.name}
              collection={active.collection}
              data={draft[active.collection.name]}
              saved={saved[active.collection.name]}
              errors={active.errors}
              options={{ rooms: rooms.map((room) => room.id ?? "").filter(Boolean) }}
              onChange={(next: Json) => {
                setDraft((now) => ({ ...now, [active.collection.name]: next }));
                setState((now) => (now.kind === "failed" ? { kind: "idle" } : now));
              }}
            />
          </fieldset>
        </div>
      </div>
    </UploadsContext>
  );
}
