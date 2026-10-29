"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { blankRecord, type UploadResult } from "./Field";
import { RecordForm } from "./RecordForm";
import type { Collection } from "@/lib/studio/schema";
import { validateCollection, type Json } from "@/lib/studio/validate";
import { cn } from "@/lib/cn";

/**
 * Loads one collection, lists its records, saves it back (T-123 – T-125, CLAUDE.md section 19).
 *
 * Mounted with a `key` of the collection name, so its state starts empty for each collection and
 * nothing has to be cleared by hand.
 *
 * Validation runs on every edit against the same schema the API uses, so Save is only offered when
 * the file would actually be valid, and each problem is shown next to the field that has it.
 */

type Record_ = Record<string, Json>;

type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; file: string; uploads: string[] }
  | { kind: "failed"; message: string };

export function CollectionEditor({
  collection,
  onDirtyChange,
}: {
  collection: Collection;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [data, setData] = useState<Json | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>({ kind: "idle" });
  /** Repo paths of files uploaded since the last save, listed in the commit hint. */
  const [uploads, setUploads] = useState<string[]>([]);

  // A subscription to something outside React: every setState here runs in the fetch callback, not
  // in the effect body.
  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/studio/collection/${collection.name}`, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? `Could not load ${collection.name}.`);
        setData(body.data);
      })
      .catch((error: Error) => {
        if (error.name !== "AbortError") setLoadError(error.message);
      });

    return () => controller.abort();
  }, [collection.name]);

  const markDirty = useCallback(
    (value: boolean) => {
      setDirty(value);
      onDirtyChange(value);
    },
    [onDirtyChange],
  );

  const records: Record_[] = useMemo(() => {
    if (data === null) return [];
    if (collection.single) return [data as Record_];
    return Array.isArray(data) ? (data as Record_[]) : [];
  }, [collection.single, data]);

  const errors = useMemo(
    () => (data === null ? [] : validateCollection(collection, data)),
    [collection, data],
  );

  /** The errors for one record, with the record's index stripped off the path. */
  const errorsForRecord = useCallback(
    (index: number): Map<string, string[]> => {
      const prefix = String(index);
      const map = new Map<string, string[]>();

      for (const error of errors) {
        let path: string | null = null;
        if (collection.single) path = error.path;
        else if (error.path === prefix) path = "";
        else if (error.path.startsWith(`${prefix}.`)) path = error.path.slice(prefix.length + 1);
        if (path === null) continue;

        const list = map.get(path) ?? [];
        list.push(error.message);
        map.set(path, list);
      }

      return map;
    },
    [collection.single, errors],
  );

  const updateRecord = useCallback(
    (index: number, record: Record_) => {
      markDirty(true);
      setSaveState({ kind: "idle" });
      setData((current) => {
        if (collection.single) return record;
        const copy = [...((current as Record_[] | null) ?? [])];
        copy[index] = record;
        return copy;
      });
    },
    [collection.single, markDirty],
  );

  const replaceAll = useCallback(
    (next: Record_[], nextSelected: number) => {
      markDirty(true);
      setSaveState({ kind: "idle" });
      setData(next);
      setSelected(nextSelected);
    },
    [markDirty],
  );

  async function save() {
    setSaveState({ kind: "saving" });
    try {
      const response = await fetch(`/api/studio/collection/${collection.name}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ data }),
      });
      const body = await response.json();

      if (!response.ok) {
        const count: number = body.errors?.length ?? 0;
        setSaveState({
          kind: "failed",
          message:
            count > 0
              ? `The server refused the save: ${count} field${count === 1 ? "" : "s"} are invalid.`
              : (body.error ?? "The save failed."),
        });
        return;
      }

      markDirty(false);
      setSaveState({ kind: "saved", file: body.file, uploads });
      setUploads([]);
    } catch (error) {
      setSaveState({ kind: "failed", message: (error as Error).message });
    }
  }

  function exportJson() {
    const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${collection.name}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const onUpload = useCallback((_field: string, result: UploadResult) => {
    setUploads((current) =>
      current.includes(result.repoPath) ? current : [...current, result.repoPath],
    );
  }, []);

  const record = records[selected];
  const canSave = dirty && errors.length === 0 && saveState.kind !== "saving";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-h3 font-semibold">{collection.title}</h2>
          <p className="text-ui text-muted">{collection.description}</p>
          <p className="mt-0.5 font-mono text-[11px] text-muted">{collection.file}</p>
        </div>

        {dirty ? <span className="text-ui font-semibold text-muted">Unsaved changes</span> : null}

        <button
          type="button"
          onClick={exportJson}
          disabled={data === null}
          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-ui font-semibold transition-colors hover:border-gold hover:text-gold disabled:opacity-40"
        >
          <Download aria-hidden="true" className="h-4 w-4" />
          Export JSON
        </button>

        <button
          type="button"
          onClick={save}
          disabled={!canSave}
          className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-ui font-semibold text-on-gold transition-[filter] hover:brightness-95 disabled:opacity-40"
        >
          {saveState.kind === "saving" ? (
            <Loader2 aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />
          ) : (
            <Save aria-hidden="true" className="h-4 w-4" />
          )}
          Save
        </button>
      </div>

      {/* One live region for the result of a save, so it is announced and not only seen. */}
      <div aria-live="polite">
        {saveState.kind === "saved" ? (
          <CommitHint file={saveState.file} uploads={saveState.uploads} />
        ) : null}
        {saveState.kind === "failed" ? (
          <p className="text-ui font-semibold text-danger">{saveState.message}</p>
        ) : null}
      </div>

      {loadError ? (
        <p role="alert" className="text-ui font-semibold text-danger">
          {loadError}
        </p>
      ) : null}

      {data === null && !loadError ? <p className="text-ui text-muted">Loading…</p> : null}

      {data !== null ? (
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
          <section aria-label={`${collection.title} list`} className="flex flex-col gap-3">
            {!collection.single ? (
              <>
                <ul className="flex flex-col gap-1.5">
                  {records.map((entry, index) => (
                    <li key={index}>
                      <RecordRow
                        collection={collection}
                        record={entry}
                        index={index}
                        total={records.length}
                        selected={index === selected}
                        problems={errorsForRecord(index).size}
                        onSelect={() => setSelected(index)}
                        onMove={(step) => {
                          const copy = [...records];
                          const to = index + step;
                          [copy[index], copy[to]] = [copy[to], copy[index]];
                          replaceAll(copy, to);
                        }}
                        onDuplicate={() => {
                          const copy = structuredClone(entry);
                          const idField = collection.idField;
                          if (idField && typeof copy[idField] === "string") {
                            copy[idField] = `${copy[idField]}-copy`;
                          }
                          replaceAll(
                            [...records.slice(0, index + 1), copy, ...records.slice(index + 1)],
                            index + 1,
                          );
                        }}
                        onDelete={() => {
                          const rest = records.filter((_, i) => i !== index);
                          replaceAll(rest, Math.max(0, Math.min(selected, rest.length - 1)));
                        }}
                      />
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() =>
                    replaceAll([...records, blankRecord(collection.fields)], records.length)
                  }
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line px-3 py-2 text-ui font-semibold transition-colors hover:border-gold hover:text-gold"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  New {collection.singular}
                </button>
              </>
            ) : null}

            {errors.length > 0 ? (
              <p className="text-ui font-semibold text-danger">
                {errors.length} problem{errors.length === 1 ? "" : "s"} to fix before saving.
              </p>
            ) : dirty ? (
              <p className="text-ui text-muted">Valid. Save when you are ready.</p>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-ui text-muted">
                <Check aria-hidden="true" className="h-4 w-4 text-success" />
                Matches the file on disk.
              </p>
            )}
          </section>

          {record ? (
            <RecordForm
              collection={collection}
              record={record}
              records={records}
              index={selected}
              errors={errorsForRecord(selected)}
              onChange={(next) => updateRecord(selected, next)}
              onUpload={onUpload}
            />
          ) : (
            <p className="text-ui text-muted">
              Nothing here yet. Add a {collection.singular} to start.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}

function RecordRow({
  collection,
  record,
  index,
  total,
  selected,
  problems,
  onSelect,
  onMove,
  onDuplicate,
  onDelete,
}: {
  collection: Collection;
  record: Record_;
  index: number;
  total: number;
  selected: boolean;
  problems: number;
  onSelect: () => void;
  onMove: (step: number) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const title = String(record[collection.titleField] ?? "Untitled");
  const meta = (collection.metaFields ?? [])
    .map((name) => record[name])
    .filter((value): value is string => typeof value === "string" && value !== "")
    .join(" · ");

  if (confirming) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-danger px-2 py-1.5">
        <p className="min-w-0 flex-1 truncate text-ui font-semibold">Delete “{title}”?</p>
        <button
          type="button"
          onClick={onDelete}
          // `hover:underline`, not a tinted fill (T-162): danger text on `--tint` measures 4.38,
          // under section 13's 4.5, and this was the one place on the site that put it there.
          // Section 13 already settles the alternative — on a light background the hover
          // affordance is an underline, which also stops the state being colour alone.
          className="rounded-md px-2 py-1 text-ui font-semibold text-danger hover:underline"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="rounded-md px-2 py-1 text-ui font-semibold text-muted hover:bg-tint"
        >
          Keep
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-1 rounded-lg border px-2 py-1.5",
        selected ? "border-gold bg-surface" : "border-line",
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className="min-w-0 flex-1 text-left"
      >
        <span className="flex items-center gap-1.5 truncate text-ui font-semibold">
          {title}
          {problems > 0 ? (
            <AlertTriangle
              aria-label={`${problems} problem${problems === 1 ? "" : "s"}`}
              className="h-3.5 w-3.5 shrink-0 text-danger"
            />
          ) : null}
        </span>
        <span className="block truncate text-[11px] text-muted">{meta || "—"}</span>
      </button>

      <RowButton label="Move up" disabled={index === 0} onClick={() => onMove(-1)}>
        <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
      </RowButton>
      <RowButton label="Move down" disabled={index === total - 1} onClick={() => onMove(1)}>
        <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
      </RowButton>
      <RowButton label={`Duplicate ${title}`} onClick={onDuplicate}>
        <Copy aria-hidden="true" className="h-3.5 w-3.5" />
      </RowButton>
      <RowButton label={`Delete ${title}`} onClick={() => setConfirming(true)}>
        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
      </RowButton>
    </div>
  );
}

function RowButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-tint hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

/** The git lines for what the last save touched (CLAUDE.md section 19, point 6). */
function CommitHint({ file, uploads }: { file: string; uploads: string[] }) {
  const paths = [file, ...uploads];
  const subject = file.split("/").pop()?.replace(".json", "") ?? "content";

  return (
    <div>
      <p className="text-ui font-semibold text-success">Saved. Nothing is live until you commit:</p>
      <pre className="mt-1 overflow-x-auto rounded-lg bg-tint p-3 text-[12px] text-ink">
        {`git add ${paths.join(" ")}\ngit commit -m "content: update ${subject}"`}
      </pre>
    </div>
  );
}
