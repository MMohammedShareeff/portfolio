"use client";

import { Field, type UploadResult } from "./Field";
import type { Collection } from "@/lib/studio/schema";
import type { Json } from "@/lib/studio/validate";

/**
 * The form for one record (T-124, CLAUDE.md section 19).
 *
 * It renders whatever the collection's schema says, in order, and knows nothing about moments or
 * projects in particular.
 */

type Record_ = Record<string, Json>;

export function RecordForm({
  collection,
  record,
  records,
  index,
  errors,
  onChange,
  onUpload,
}: {
  collection: Collection;
  record: Record_;
  /** The other records, used to suggest chip values that are already in use. */
  records: Record_[];
  index: number;
  /** Errors for this record, keyed by field path. */
  errors: Map<string, string[]>;
  onChange: (record: Record_) => void;
  onUpload: (field: string, result: UploadResult) => void;
}) {
  return (
    <section
      aria-label={`Edit ${collection.singular}`}
      className="flex min-w-0 flex-col gap-5 rounded-(--radius-card) border border-line bg-surface p-4 md:p-6"
    >
      {collection.fields.map((field) => (
        <Field
          key={field.name}
          field={field}
          value={record[field.name]}
          errors={narrow(errors, field.name)}
          suggestions={
            field.suggestFrom === "self" ? suggestionsFor(records, field.name, index) : undefined
          }
          onChange={(next) => {
            const copy = { ...record };
            // An absent optional field is left out of the JSON rather than written as null, so the
            // file keeps matching the TypeScript type, where it is `field?: T`.
            if (next === undefined || next === "") delete copy[field.name];
            else copy[field.name] = next;
            onChange(copy);
          }}
          onUpload={onUpload}
        />
      ))}
    </section>
  );
}

/** Narrows an error map to the paths under one field. */
function narrow(errors: Map<string, string[]>, name: string): Map<string, string[]> {
  const nested = new Map<string, string[]>();
  for (const [path, messages] of errors) {
    if (path === name) nested.set("", messages);
    else if (path.startsWith(`${name}.`)) nested.set(path.slice(name.length + 1), messages);
  }
  return nested;
}

/** Chip values already used by the other records, so spelling stays consistent across them. */
function suggestionsFor(records: Record_[], field: string, skip: number): string[] {
  const seen = new Set<string>();

  records.forEach((record, index) => {
    if (index === skip) return;
    const value = record[field];
    if (!Array.isArray(value)) return;
    for (const entry of value) if (typeof entry === "string") seen.add(entry);
  });

  return Array.from(seen).sort((a, b) => a.localeCompare(b));
}
