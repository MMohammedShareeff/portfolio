"use client";

import { useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Undo2,
} from "lucide-react";
import { blankRecord } from "./Field";
import { Preview } from "./Preview";
import { RecordForm } from "./RecordForm";
import { RESERVED_SECTION_IDS, type Collection } from "@/lib/studio/schema";
import type { Json, ValidationError } from "@/lib/studio/validate";
import { cn } from "@/lib/cn";

type Record_ = Record<string, Json>;

/** "Log service (v2)" to "log-service-v2". Empty for a title with no Latin letters or digits. */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

const asRecords = (value: Json): Record_[] => (Array.isArray(value) ? (value as Record_[]) : []);

/** Lists one collection's records and edits the chosen one. The data itself lives in `Studio`. */
export function CollectionEditor({
  collection,
  data,
  saved,
  errors,
  options,
  onChange,
}: {
  collection: Collection;
  data: Json;
  /** What is published now, for "undo my changes" and for telling a new record from an old one. */
  saved: Json;
  errors: ValidationError[];
  /** Ids from other collections, for fields that point at them. */
  options: Record<string, string[]>;
  onChange: (next: Json) => void;
}) {
  const [selected, setSelected] = useState(0);
  const { idField, titleField } = collection;
  const records = collection.single ? [data as Record_] : asRecords(data);
  const changed = JSON.stringify(data) !== JSON.stringify(saved);
  const canHide = collection.fields.some((field) => field.name === "hidden");
  const record = records[selected];

  /** The errors for one record, with the record's index stripped off the path. */
  function errorsFor(index: number): Map<string, string[]> {
    const map = new Map<string, string[]>();
    for (const error of errors) {
      let path = error.path;
      if (!collection.single) {
        const [first, ...rest] = path.split(".");
        if (first !== String(index)) continue;
        path = rest.join(".");
      }
      map.set(path, [...(map.get(path) ?? []), error.message]);
    }
    return map;
  }

  function freeId(wanted: string, except: number): string {
    const taken = new Set(records.filter((_, i) => i !== except).map((entry) => entry[idField!]));
    let base = wanted || `${collection.singular}-${records.length}`;
    // "Project log" would become #project-log, which is where a project opens.
    if (collection.name === "sections" && RESERVED_SECTION_IDS.test(base)) base = `my-${base}`;
    let id = base;
    for (let n = 2; taken.has(id); n += 1) id = `${base}-${n}`;
    return id;
  }

  /**
   * Writes one record back. The link name follows the title while the record is still new, because
   * nobody has the link yet; once published it stays put unless it is changed on purpose.
   */
  function update(index: number, next: Record_) {
    if (collection.single) return onChange(next);
    const before = records[index];
    let result = next;

    if (idField) {
      const builtIn = collection.name === "sections" && next.kind !== "custom";
      const isNew = !asRecords(saved).some((entry) => entry[idField] === before[idField]);
      const becameCustom = next.kind === "custom" && before.kind !== "custom";
      const retitled = isNew && next[titleField] !== before[titleField];

      if (builtIn) result = { ...next, [idField]: next.kind };
      else if ((retitled || becameCustom) && next[idField] === before[idField]) {
        const auto = slugify(String(before[titleField] ?? ""));
        const untouched = !before[idField] || String(before[idField]).startsWith(auto);
        if (untouched || becameCustom) {
          result = { ...next, [idField]: freeId(slugify(String(next[titleField] ?? "")), index) };
        }
      }
    }
    onChange(records.map((entry, i) => (i === index ? result : entry)));
  }

  function replaceAll(next: Record_[], nextSelected: number) {
    onChange(next);
    setSelected(Math.max(0, Math.min(nextSelected, next.length - 1)));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-h2 font-bold">{collection.title}</h2>
          <p className="mt-1 max-w-(--container-prose) text-ui text-muted">
            {collection.description}
          </p>
        </div>
        {changed ? (
          <button
            type="button"
            onClick={() => {
              if (!window.confirm(`Undo every change you made to ${collection.title}?`)) return;
              onChange(saved);
              setSelected(0);
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-(--radius-btn) bg-tint px-4 text-ui font-bold hover:bg-line"
          >
            <Undo2 aria-hidden="true" className="h-4 w-4" />
            Undo my changes
          </button>
        ) : null}
      </div>

      <div
        className={cn(
          "flex flex-col gap-6",
          !collection.single && "xl:grid xl:grid-cols-[23rem_minmax(0,1fr)] xl:items-start",
        )}
      >
        {!collection.single ? (
          <section aria-label={`${collection.title} list`} className="flex flex-col gap-3">
            {records.length > 0 ? (
              <ul className="flex flex-col gap-1.5">
                {records.map((entry, index) => (
                  <li key={index}>
                    <RecordRow
                      collection={collection}
                      record={entry}
                      index={index}
                      total={records.length}
                      selected={index === selected}
                      problems={errorsFor(index).size}
                      onSelect={() => setSelected(index)}
                      onMove={(step) => {
                        const copy = [...records];
                        const to = index + step;
                        [copy[index], copy[to]] = [copy[to], copy[index]];
                        replaceAll(copy, to);
                      }}
                      onToggleHidden={
                        canHide
                          ? () => {
                              const { hidden, ...rest } = entry;
                              const next: Record_ = hidden ? rest : { ...rest, hidden: true };
                              onChange(records.map((other, i) => (i === index ? next : other)));
                            }
                          : undefined
                      }
                      onDuplicate={() => {
                        const copy = structuredClone(entry);
                        if (idField) copy[idField] = freeId(`${entry[idField]}-copy`, -1);
                        if (collection.name === "sections") copy.kind = "custom";
                        replaceAll(
                          [...records.slice(0, index + 1), copy, ...records.slice(index + 1)],
                          index + 1,
                        );
                      }}
                      // The site's own sections can be hidden but not deleted: one wrong press here
                      // once took every project off the home page.
                      onDelete={
                        collection.name === "sections" && entry.kind !== "custom"
                          ? undefined
                          : () =>
                              replaceAll(
                                records.filter((_, i) => i !== index),
                                index < selected ? selected - 1 : selected,
                              )
                      }
                    />
                  </li>
                ))}
              </ul>
            ) : null}

            <button
              type="button"
              onClick={() =>
                replaceAll([...records, blankRecord(collection.fields)], records.length)
              }
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-(--radius-btn) bg-navy px-5 text-[1rem] font-bold text-white hover:brightness-125 dark:bg-[#1b4f95]"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              New {collection.singular}
            </button>
          </section>
        ) : null}

        {record ? (
          <div className="flex min-w-0 flex-col gap-7">
            <Preview collection={collection.name} record={record} />
            <RecordForm
              key={selected}
              collection={collection}
              record={record}
              records={records}
              index={selected}
              errors={errorsFor(selected)}
              options={options}
              onChange={(next) => update(selected, next)}
            />
          </div>
        ) : (
          <p className="text-body text-muted">
            Nothing here yet. Add a {collection.singular} to start.
          </p>
        )}
      </div>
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
  onToggleHidden,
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
  /** Left out for a record that must stay. */
  onDelete?: () => void;
  /** Left out for a collection that has no "hidden" field. */
  onToggleHidden?: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const title = String(record[collection.titleField] || `New ${collection.singular}`);
  const hidden = record.hidden === true;
  const meta = (collection.metaFields ?? [])
    .map((name) => record[name])
    .filter((value): value is string => typeof value === "string" && value !== "")
    .join(" · ");

  if (confirming && onDelete) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-danger px-2 py-1.5">
        <p className="min-w-0 flex-1 truncate text-ui font-semibold">Delete “{title}”?</p>
        <button
          type="button"
          onClick={onDelete}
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
        "flex items-center gap-0.5 rounded-xl py-2 pr-1 pl-3.5",
        selected ? "bg-tint shadow-[inset_0_0_0_2px_var(--link)]" : "bg-surface",
        hidden && "opacity-70",
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className="min-w-0 flex-1 text-left"
      >
        <span className="flex items-center gap-1.5 truncate font-bold">
          {title}
          {problems > 0 ? (
            <AlertTriangle
              aria-label={`${problems} problem${problems === 1 ? "" : "s"}`}
              className="h-3.5 w-3.5 shrink-0 text-danger"
            />
          ) : null}
        </span>
        <span className="block truncate text-ui text-muted">
          {[hidden ? "Hidden" : "", meta].filter(Boolean).join(" · ") || "—"}
        </span>
      </button>

      <RowButton label={`Move ${title} up`} disabled={index === 0} onClick={() => onMove(-1)}>
        <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
      </RowButton>
      <RowButton
        label={`Move ${title} down`}
        disabled={index === total - 1}
        onClick={() => onMove(1)}
      >
        <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
      </RowButton>
      {onToggleHidden ? (
        <RowButton label={`${hidden ? "Show" : "Hide"} ${title}`} onClick={onToggleHidden}>
          {hidden ? (
            <EyeOff aria-hidden="true" className="h-3.5 w-3.5" />
          ) : (
            <Eye aria-hidden="true" className="h-3.5 w-3.5" />
          )}
        </RowButton>
      ) : null}
      <RowButton label={`Duplicate ${title}`} onClick={onDuplicate}>
        <Copy aria-hidden="true" className="h-3.5 w-3.5" />
      </RowButton>
      {onDelete ? (
        <RowButton label={`Delete ${title}`} onClick={() => setConfirming(true)}>
          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
        </RowButton>
      ) : null}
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
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="inline-flex h-11 w-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-tint hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
