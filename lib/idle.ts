/**
 * Run a low-priority task when the browser has nothing better to do (T-156).
 *
 * Used for warming the overlay chunks once a chapter that can open one is near the viewport
 * (`components/ui/LazySection.tsx`). It is deliberately **not** a page-load prefetch: downloading
 * every panel up front would undo the splitting those panels exist for, and CLAUDE.md section 8
 * point 4 is explicit that a panel's code arrives on first open. This only moves the download from
 * "when you click" to "shortly before you could click", and only for the panel the chapter you are
 * reading would actually open.
 *
 * **It declines on a metered or slow connection.** `saveData` is the visitor saying they are paying
 * for bytes, and speculative bytes are the first thing that should go; `2g`/`slow-2g` means a
 * speculative download would compete with the content still arriving. In both cases the panel still
 * works — it loads on open, as it always did.
 *
 * `requestIdleCallback` is missing in Safari before 16.4, so a timeout stands in. Both return a
 * cancel function, because a visitor can scroll a chapter back out of view before the callback runs
 * and a React effect has to be able to clean up after itself.
 */

type Connection = { saveData?: boolean; effectiveType?: string };

function connection(): Connection | undefined {
  return (navigator as Navigator & { connection?: Connection }).connection;
}

/** True when speculative downloading would be rude: metered, or slow enough to get in the way. */
export function prefersLessData(): boolean {
  const link = connection();
  if (!link) return false;
  if (link.saveData) return true;
  return link.effectiveType === "2g" || link.effectiveType === "slow-2g";
}

export function onIdle(task: () => void, timeout = 2_000): () => void {
  if (typeof window === "undefined") return () => {};
  if (prefersLessData()) return () => {};

  const idle = (window as Window & typeof globalThis & { requestIdleCallback?: typeof setTimeout })
    .requestIdleCallback;

  if (typeof idle === "function") {
    const handle = (
      window as unknown as {
        requestIdleCallback: (cb: () => void, options?: { timeout: number }) => number;
      }
    ).requestIdleCallback(task, { timeout });
    return () => {
      (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(
        handle,
      );
    };
  }

  const handle = window.setTimeout(task, 200);
  return () => window.clearTimeout(handle);
}
