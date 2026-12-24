"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { PlatformId } from "@/content/platforms";
import type { PlatformStats } from "@/lib/stats/types";
import { asset } from "./asset";
import { useLazySection } from "./useLazySection";

export type LiveStats = Partial<Record<PlatformId, PlatformStats>>;

/**
 * The stats the browser has fetched, as one small store (T-075, T-076).
 *
 * **Why fetch at all, when the page is server-rendered?** Because the page is a static prerender:
 * a chapter's markup is built once and served from the edge, so a number baked into it would be as
 * old as the last deploy. The route in front of the adapters is the thing with an hour-long cache,
 * so the browser asks it once a section is near (CLAUDE.md section 8 point 6) and the numbers
 * refresh in place.
 *
 * **One fetch per platform per page load.** Three places want these numbers: the chapter 1 tiles,
 * the chapter 4 cards and the chess room, and they ask at different moments. So the answers live
 * here rather than in any one component's state, and a caller asking for a platform that is already
 * in flight waits on the same promise. Two chapters showing the same figure can therefore never
 * show two different values, which is the whole of T-076.
 *
 * **It is a store, not a hook's state**, read through `useSyncExternalStore`. That is what a shared
 * module-level cache is, and saying so keeps every update out of an effect body: a component that
 * mounts after the answers have arrived, such as a room panel opened twice, renders them
 * immediately instead of flashing a check it does not need.
 *
 * **It cannot fail loudly.** A rejected fetch, a 404 or nonsense in the body all leave that
 * platform absent, and the caller keeps showing what the server rendered. The route itself already
 * never returns an error (`lib/stats/index.ts`), so this is the belt to its braces: offline, a
 * blocked request, a deploy mid-scroll.
 */
type Snapshot = {
  /** Everything that has answered so far. */
  stats: LiveStats;
  /** Which platforms are being asked right now, which is what "Checking…" means. */
  pending: ReadonlySet<PlatformId>;
};

const answered = new Map<PlatformId, PlatformStats>();
const inFlight = new Map<PlatformId, Promise<void>>();
const listeners = new Set<() => void>();

/** Stable identity, so the server and the first client render agree and nothing loops. */
const EMPTY: Snapshot = { stats: {}, pending: new Set() };
let snapshot: Snapshot = EMPTY;

function publish() {
  snapshot = {
    stats: Object.fromEntries(answered) as LiveStats,
    pending: new Set(inFlight.keys()),
  };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return EMPTY;
}

/**
 * Nothing aborts. A shared request belongs to whoever else is waiting on it too, so a component
 * unmounting must not cancel it; these are two-kilobyte GETs against an hour-long edge cache.
 */
function fetchOnce(id: PlatformId): Promise<void> {
  if (answered.has(id)) return Promise.resolve();

  const pending = inFlight.get(id);
  if (pending) return pending;

  const request = (async () => {
    try {
      const response = await fetch(asset(`/data/stats/${id}.json`), { cache: "no-cache" });
      if (!response.ok) return;
      const body = (await response.json()) as PlatformStats;
      // A body with no timestamp is not a PlatformStats, whatever answered.
      if (typeof body?.updatedAt !== "string") return;
      answered.set(id, body);
    } catch {
      // Left absent on purpose: the caller keeps the numbers the server rendered.
    } finally {
      inFlight.delete(id);
      publish();
    }
  })();

  inFlight.set(id, request);
  publish();
  return request;
}

/**
 * Reads the store. Every hook below is this plus a decision about when to ask.
 *
 * `ids` must be a stable reference, a module-level constant rather than an inline array, or the
 * effect that asks re-runs on every render.
 */
function useStatsStore(ids: readonly PlatformId[]) {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const stats = useMemo(() => {
    const mine: LiveStats = {};
    for (const id of ids) {
      const value = current.stats[id];
      if (value) mine[id] = value;
    }
    return mine;
  }, [current, ids]);

  const loading = useMemo(() => ids.some((id) => current.pending.has(id)), [current, ids]);

  return { stats, loading };
}

/** Asks as soon as `when` is true. The chess room passes `true`: the panel only mounts on open. */
export function useLiveStats(ids: readonly PlatformId[], when: boolean) {
  const view = useStatsStore(ids);

  useEffect(() => {
    if (!when) return;
    void Promise.all(ids.map(fetchOnce));
  }, [ids, when]);

  return view;
}

/**
 * Asks when the section nears the viewport, 400px out, and never again. Put the returned `ref` on
 * the element that holds the numbers.
 *
 * The request is fired straight from `onVisible` rather than through a piece of React state: the
 * store already re-renders everyone subscribed when an answer lands, so a "we have started asking"
 * flag would only be a second copy of what `pending` already says.
 */
export function useLiveStatsWhenNear<T extends HTMLElement = HTMLDivElement>(
  sectionId: string,
  ids: readonly PlatformId[],
) {
  const view = useStatsStore(ids);
  const { ref } = useLazySection<T>(sectionId, {
    onVisible: () => {
      void Promise.all(ids.map(fetchOnce));
    },
  });

  return { ref, ...view };
}
