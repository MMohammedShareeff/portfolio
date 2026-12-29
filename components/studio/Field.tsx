"use client";

import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload, X } from "lucide-react";
import { useUploads, type UploadResult } from "./uploads";
import {
  uploadExtensions,
  type Field as FieldSchema,
  type UploadTarget,
} from "@/lib/studio/schema";
import { matches, type Json } from "@/lib/studio/validate";
import { cn } from "@/lib/cn";

/**
 * One control per field kind (T-124, CLAUDE.md section 19).
 *
 * Everything is driven by the schema: this file knows how to render a `kind`, not what the fields
 * of a moment are. Adding a field to `lib/studio/schema.ts` is therefore the whole job.
 *
 * Labels, help text and error messages are tied to their control with `aria-describedby`, so the
 * studio is usable with a screen reader and a keyboard like the rest of the site.
 */

export type FieldProps = {
  field: FieldSchema;
  value: Json | undefined;
  onChange: (value: Json | undefined) => void;
  /** Error messages for this field, keyed by the path below it ("" for the field itself). */
  errors: Map<string, string[]>;
  /** Values already used elsewhere in the collection, offered as suggestions for chips. */
  suggestions?: readonly string[];
  /** Lets a group react to an upload, e.g. setting a certificate's kind from its file. */
  onUpload?: (fieldName: string, result: UploadResult) => void;
};

/** Whether a field applies to this record, e.g. "items" only on a custom section. */
export function isShown(field: FieldSchema, record: Record<string, Json>): boolean {
  return !field.showIf || matches(field.showIf.is, record[field.showIf.field]);
}

const inputClasses =
  "w-full min-h-12 rounded-(--radius-btn) border-[1.5px] border-field bg-surface px-3.5 py-2.5 text-body text-ink " +
  "placeholder:text-muted";

function errorsFor(errors: Map<string, string[]>, path = ""): string[] {
  return errors.get(path) ?? [];
}

/** Narrows the error map to the keys below one field, so a group can pass them on. */
function nest(errors: Map<string, string[]>, prefix: string): Map<string, string[]> {
  const nested = new Map<string, string[]>();
  for (const [path, messages] of errors) {
    if (path === prefix) nested.set("", messages);
    else if (path.startsWith(`${prefix}.`)) nested.set(path.slice(prefix.length + 1), messages);
  }
  return nested;
}

export function Field({ field, value, onChange, errors, suggestions, onUpload }: FieldProps) {
  const id = useId();
  const own = errorsFor(errors);
  const describedBy = [field.help ? `${id}-help` : null, own.length ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline gap-2">
        <label
          htmlFor={field.kind === "group" || field.kind === "list" ? undefined : id}
          className="font-bold text-ink"
        >
          {field.label}
          {field.required ? <span className="text-danger"> *</span> : null}
        </label>
      </div>

      {field.help ? (
        <p id={`${id}-help`} className="text-ui text-muted">
          {field.help}
        </p>
      ) : null}

      <Control
        id={id}
        describedBy={describedBy || undefined}
        invalid={own.length > 0}
        field={field}
        value={value}
        onChange={onChange}
        errors={errors}
        suggestions={suggestions}
        onUpload={onUpload}
      />

      {own.length > 0 ? (
        <ul id={`${id}-error`} className="text-ui font-semibold text-danger">
          {own.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

type ControlProps = FieldProps & {
  id: string;
  describedBy?: string;
  invalid: boolean;
};

function Control({
  id,
  describedBy,
  invalid,
  field,
  value,
  onChange,
  errors,
  suggestions,
  onUpload,
}: ControlProps) {
  const shared = {
    id,
    "aria-describedby": describedBy,
    "aria-invalid": invalid || undefined,
    className: cn(inputClasses, invalid && "border-danger"),
  };

  switch (field.kind) {
    case "textarea":
      return (
        <textarea
          {...shared}
          rows={4}
          value={typeof value === "string" ? value : ""}
          placeholder={field.placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      );

    case "paragraphs":
      return (
        <ParagraphsInput
          {...shared}
          values={Array.isArray(value) ? (value as string[]) : []}
          onChange={onChange}
        />
      );

    case "select":
      return (
        <select
          {...shared}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Choose…</option>
          {field.options?.map((option) => (
            <option key={option} value={option}>
              {field.optionLabels?.[option] ?? option}
            </option>
          ))}
        </select>
      );

    case "checkbox":
      return (
        <label className="inline-flex items-center gap-2 text-body">
          <input
            id={id}
            type="checkbox"
            aria-describedby={describedBy}
            checked={value === true}
            onChange={(event) => onChange(event.target.checked)}
            className="h-4 w-4 accent-[var(--gold)]"
          />
          <span className="text-ui text-muted">{value === true ? "Yes" : "No"}</span>
        </label>
      );

    case "number":
      return (
        <input
          {...shared}
          type="number"
          value={typeof value === "number" ? value : ""}
          onChange={(event) =>
            onChange(event.target.value === "" ? undefined : Number(event.target.value))
          }
        />
      );

    case "date":
      return (
        <input
          {...shared}
          type="date"
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value || undefined)}
        />
      );

    case "month":
      return (
        <input
          {...shared}
          type="month"
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value || undefined)}
        />
      );

    case "chips":
      return (
        <ChipsInput
          id={id}
          describedBy={describedBy}
          invalid={invalid}
          values={Array.isArray(value) ? (value as string[]) : []}
          suggestions={suggestions}
          onChange={onChange}
        />
      );

    case "images":
      return (
        <ImagesField
          id={id}
          describedBy={describedBy}
          invalid={invalid}
          field={field}
          values={Array.isArray(value) ? (value as string[]) : []}
          onChange={onChange}
        />
      );

    case "image":
    case "file":
      return (
        <UploadField
          id={id}
          describedBy={describedBy}
          invalid={invalid}
          field={field}
          value={typeof value === "string" ? value : ""}
          onChange={onChange}
          onUpload={onUpload}
        />
      );

    case "group":
      return (
        <GroupField
          field={field}
          value={value}
          onChange={onChange}
          errors={errors}
          suggestions={suggestions}
          onUpload={onUpload}
        />
      );

    case "list":
      return (
        <ListField
          field={field}
          value={value}
          onChange={onChange}
          errors={errors}
          onUpload={onUpload}
        />
      );

    default:
      return (
        <input
          {...shared}
          type={field.kind === "url" ? "text" : "text"}
          inputMode={field.kind === "url" ? "url" : undefined}
          value={typeof value === "string" ? value : ""}
          placeholder={field.placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      );
  }
}

const splitParagraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block !== "");

/**
 * One box, with a blank line between paragraphs. What is typed is kept exactly as typed: the tidied
 * version goes to the record, and never back into the box, where it would eat the space or the new
 * line that was just pressed.
 */
function ParagraphsInput({
  values,
  onChange,
  ...shared
}: {
  id: string;
  className: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  values: string[];
  onChange: (value: Json) => void;
}) {
  const [text, setText] = useState(() => values.join("\n\n"));
  // Something else changed the record, such as "undo my changes".
  const shown =
    JSON.stringify(splitParagraphs(text)) === JSON.stringify(values) ? text : values.join("\n\n");

  return (
    <textarea
      {...shared}
      rows={8}
      value={shown}
      onChange={(event) => {
        setText(event.target.value);
        onChange(splitParagraphs(event.target.value));
      }}
    />
  );
}

function ChipsInput({
  id,
  describedBy,
  invalid,
  values,
  suggestions,
  onChange,
}: {
  id: string;
  describedBy?: string;
  invalid: boolean;
  values: string[];
  suggestions?: readonly string[];
  onChange: (value: Json) => void;
}) {
  const [draft, setDraft] = useState("");
  const listId = `${id}-suggestions`;

  function add(raw: string) {
    // A comma is the other thing people type between tags, so it is treated like Enter.
    const entries = raw
      .split(",")
      .map((entry) => entry.trim())
      .filter((entry) => entry !== "" && !values.includes(entry));
    if (entries.length > 0) onChange([...values, ...entries]);
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-2">
      {values.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {values.map((entry, index) => (
            <li key={`${entry}-${index}`}>
              <span className="inline-flex items-center gap-1 rounded-lg bg-tint px-2.5 py-1.5 text-ui font-semibold text-ink">
                {entry}
                <button
                  type="button"
                  onClick={() => onChange(values.filter((_, i) => i !== index))}
                  aria-label={`Remove ${entry}`}
                  className="text-muted hover:text-danger"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <input
        id={id}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        list={suggestions && suggestions.length > 0 ? listId : undefined}
        value={draft}
        placeholder="Type and press Enter"
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            add(draft);
          } else if (event.key === "Backspace" && draft === "" && values.length > 0) {
            onChange(values.slice(0, -1));
          }
        }}
        // Leaving the field should not quietly throw away what was typed in it.
        onBlur={() => add(draft)}
        className={cn(inputClasses, invalid && "border-danger")}
      />

      {suggestions && suggestions.length > 0 ? (
        <datalist id={listId}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      ) : null}
    </div>
  );
}

function UploadField({
  id,
  describedBy,
  invalid,
  field,
  value,
  onChange,
  onUpload,
}: {
  id: string;
  describedBy?: string;
  invalid: boolean;
  field: FieldSchema;
  value: string;
  onChange: (value: Json) => void;
  onUpload?: (fieldName: string, result: UploadResult) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [message, setMessage] = useState("");

  const { add, preview } = useUploads();

  async function upload(file: File) {
    if (!field.upload) return;
    setStatus("uploading");
    setMessage("");

    try {
      const result = await add(file, field.upload);
      setStatus("idle");
      onChange(result.publicPath);
      onUpload?.(field.name, result);
    } catch (error) {
      setStatus("error");
      setMessage((error as Error).message);
    }
  }

  const isImage = field.kind === "image" && value !== "";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-3">
        {isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview(value)}
            alt=""
            className="h-16 w-16 shrink-0 rounded-md border border-line object-cover"
          />
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <input
            id={id}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            value={value}
            placeholder="No file yet"
            onChange={(event) => onChange(event.target.value)}
            className={cn(inputClasses, invalid && "border-danger")}
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-(--radius-btn) bg-tint px-4 text-ui font-bold hover:bg-line"
            >
              <Upload aria-hidden="true" className="h-3.5 w-3.5" />
              {status === "uploading" ? "Preparing…" : value ? "Replace file" : "Upload file"}
            </button>

            {value ? (
              <a
                href={preview(value)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ui font-semibold text-muted hover:underline"
              >
                Open
              </a>
            ) : null}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={field.upload ? uploadExtensions[field.upload].join(",") : undefined}
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              // The input is cleared so choosing the same file twice still fires a change.
              event.target.value = "";
              if (file) void upload(file);
            }}
          />
        </div>
      </div>

      {status === "error" ? (
        <p role="alert" className="text-ui font-semibold text-danger">
          {message}
        </p>
      ) : null}
    </div>
  );
}

function ImagesField({
  id,
  describedBy,
  invalid,
  field,
  values,
  onChange,
}: {
  id: string;
  describedBy?: string;
  invalid: boolean;
  field: FieldSchema;
  values: string[];
  onChange: (value: Json) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [message, setMessage] = useState("");

  const { add, preview } = useUploads();

  /** Adds every file chosen at once, in the order they were picked. */
  async function upload(files: File[]) {
    if (!field.upload) return;
    setStatus("uploading");
    setMessage("");

    const added: string[] = [];
    for (const file of files) {
      try {
        const result = await add(file, field.upload);
        added.push(result.publicPath);
      } catch (error) {
        setStatus("error");
        setMessage((error as Error).message);
        break;
      }
    }

    if (added.length > 0) onChange([...values, ...added]);
    setStatus((current) => (current === "error" ? current : "idle"));
  }

  function move(index: number, step: number) {
    const next = [...values];
    const to = index + step;
    if (to < 0 || to >= next.length) return;
    [next[index], next[to]] = [next[to], next[index]];
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-2" id={id} aria-describedby={describedBy}>
      {values.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {values.map((entry, index) => (
            <li
              key={`${entry}-${index}`}
              className="w-28 rounded-lg border border-line bg-surface p-1.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview(entry)} alt="" className="h-20 w-full rounded-sm object-cover" />
              <div className="mt-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label={`Move image ${index + 1} earlier`}
                  className="px-1 text-ui text-muted hover:text-ink disabled:opacity-30"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => onChange(values.filter((_, i) => i !== index))}
                  aria-label={`Remove image ${index + 1}`}
                  className="text-muted hover:text-danger"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === values.length - 1}
                  aria-label={`Move image ${index + 1} later`}
                  className="px-1 text-ui text-muted hover:text-ink disabled:opacity-30"
                >
                  ›
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {field.fromMedia ? null : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
            "inline-flex min-h-11 w-fit items-center gap-1.5 rounded-(--radius-btn) bg-tint px-4 text-ui font-bold hover:bg-line",
            invalid && "shadow-[inset_0_0_0_2px_var(--danger)]",
          )}
        >
          <Upload aria-hidden="true" className="h-3.5 w-3.5" />
          {status === "uploading" ? "Preparing…" : "Add images"}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={field.upload ? uploadExtensions[field.upload].join(",") : undefined}
        hidden
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length > 0) void upload(files);
        }}
      />

      {status === "error" ? (
        <p role="alert" className="text-ui font-semibold text-danger">
          {message}
        </p>
      ) : null}
    </div>
  );
}

function GroupField({
  field,
  value,
  onChange,
  errors,
  suggestions,
  onUpload,
}: {
  field: FieldSchema;
  value: Json | undefined;
  onChange: (value: Json | undefined) => void;
  errors: Map<string, string[]>;
  suggestions?: readonly string[];
  onUpload?: (fieldName: string, result: UploadResult) => void;
}) {
  const present = typeof value === "object" && value !== null && !Array.isArray(value);
  const record = present ? (value as Record<string, Json>) : {};

  if (!present && field.optional) {
    return (
      <button
        type="button"
        onClick={() => onChange(blankRecord(field.fields ?? []))}
        className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-(--radius-btn) bg-tint px-4 text-ui font-bold hover:bg-line"
      >
        <Plus aria-hidden="true" className="h-3.5 w-3.5" />
        Add {field.label.toLowerCase()}
      </button>
    );
  }

  return (
    <fieldset className="rounded-(--radius-card) border border-line p-4">
      <legend className="px-1 text-ui font-semibold text-muted">{field.label}</legend>

      <div className="flex flex-col gap-4">
        <Fields
          fields={field.fields ?? []}
          record={record}
          errors={errors}
          suggestions={suggestions}
          onChange={onChange}
          onUpload={(name, result) => {
            // A certificate's file decides whether it is a PDF or an image, so the sibling
            // "kind" field is filled in rather than asked about twice.
            const siblingKind = (field.fields ?? []).find((sibling) => sibling.name === "kind");
            if (name === "file" && siblingKind) {
              onChange({ ...record, file: result.publicPath, kind: result.kind });
            }
            // A group inside a group may care too.
            onUpload?.(name, result);
          }}
        />
      </div>

      {field.optional ? (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="mt-4 inline-flex items-center gap-1.5 text-ui font-semibold text-muted hover:text-danger"
        >
          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
          Remove {field.label.toLowerCase()}
        </button>
      ) : null}
    </fieldset>
  );
}

type Record_ = Record<string, Json>;

/** The fields of a group or of one list entry. */
function Fields({
  fields,
  record,
  errors,
  suggestions,
  onChange,
  onUpload,
}: {
  fields: readonly FieldSchema[];
  record: Record_;
  errors: Map<string, string[]>;
  suggestions?: readonly string[];
  onChange: (next: Record_) => void;
  onUpload?: (fieldName: string, result: UploadResult) => void;
}) {
  const firstMedia = fields.find((child) => child.fromMedia);
  return fields.map((child) => {
    const value = record[child.name];
    const empty = !Array.isArray(value) || value.length === 0;
    return (
      <Fragment key={child.name}>
        {child === firstMedia ? (
          <MediaPicker fields={fields} record={record} onChange={onChange} />
        ) : null}
        {child.fromMedia && empty ? null : (
          <Field
            field={child}
            value={value}
            errors={nest(errors, child.name)}
            suggestions={suggestions}
            onUpload={onUpload}
            onChange={(next) => onChange({ ...record, [child.name]: next as Json })}
          />
        )}
        {child.pickFrom ? (
          <PicturePicker
            pictures={child.pickFrom.flatMap((name) => picturesIn(record[name]))}
            value={value}
            onPick={(path) => onChange({ ...record, [child.name]: path })}
          />
        ) : null}
      </Fragment>
    );
  });
}

/** The picture paths in a list of pictures, or in a list of records that each hold one. */
const picturesIn = (value: Json | undefined): string[] =>
  (Array.isArray(value) ? value : [])
    .map((entry) => (typeof entry === "string" ? entry : (entry as Record_ | null)?.file))
    .filter((path): path is string => typeof path === "string" && path !== "");

function PicturePicker({
  pictures,
  value,
  onPick,
}: {
  pictures: string[];
  value: Json | undefined;
  onPick: (path: string) => void;
}) {
  const { preview } = useUploads();
  if (pictures.length === 0) return null;
  return (
    <div>
      <p className="text-ui font-semibold text-muted">Choose the cover from this album:</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {pictures.map((path, index) => (
          <li key={path}>
            <button
              type="button"
              onClick={() => onPick(path)}
              aria-label={`Use picture ${index + 1} as the cover`}
              aria-pressed={path === value}
              className={cn(
                "block overflow-hidden rounded-lg border-3",
                path === value ? "border-gold" : "border-transparent hover:border-line",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview(path)} alt="" className="h-20 w-24 object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "last-slice_teaser.mp4" to "Last slice teaser". */
function titleFrom(fileName: string): string {
  const words = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[-_\s]+/g, " ")
    .trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const MEDIA: readonly { target: UploadTarget; field: string }[] = [
  { target: "design-piece", field: "photos" },
  { target: "design-video", field: "videos" },
  { target: "design-file", field: "files" },
];

/** One box for everything: each file goes to the pictures, the videos or the files by its type. */
function MediaPicker({
  fields,
  record,
  onChange,
}: {
  fields: readonly FieldSchema[];
  record: Record_;
  onChange: (next: Record_) => void;
}) {
  const { add } = useUploads();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);

  // Files take a moment to prepare, and the form may have been typed in meanwhile.
  const latest = useRef({ record, onChange });
  useEffect(() => {
    latest.current = { record, onChange };
  });

  const listOf = (from: Record_, name: string) =>
    Array.isArray(from[name]) ? (from[name] as Json[]) : [];

  async function sort(chosen: File[]) {
    setBusy(true);
    const failed: string[] = [];
    const added: Record<string, Json[]> = {};
    for (const file of chosen) {
      const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      const place = MEDIA.find(({ target }) => uploadExtensions[target].includes(extension));
      try {
        if (!place) {
          const allowed = MEDIA.flatMap(({ target }) => uploadExtensions[target]);
          throw new Error(`This type does not work here. Use ${allowed.join(", ")}.`);
        }
        const { publicPath } = await add(file, place.target);
        (added[place.field] ??= []).push(
          place.field === "photos" ? publicPath : { title: titleFrom(file.name), file: publicPath },
        );
      } catch (error) {
        failed.push(`${file.name}: ${(error as Error).message}`);
      }
    }
    const now = latest.current;
    const next = { ...now.record };
    for (const [name, entries] of Object.entries(added)) {
      next[name] = [...listOf(now.record, name), ...entries];
    }
    if (Object.keys(added).length > 0) now.onChange(next);
    setProblems(failed);
    setBusy(false);
  }

  function addBlank(name: string, extra: Record_ = {}) {
    const inner = fields.find((child) => child.name === name)?.fields ?? [];
    onChange({ ...record, [name]: [...listOf(record, name), { ...blankRecord(inner), ...extra }] });
  }

  const quiet = "min-h-11 font-bold text-link hover:underline";
  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        const dropped = Array.from(event.dataTransfer.files);
        if (dropped.length > 0 && !busy) void sort(dropped);
      }}
      className={cn(
        "rounded-(--radius-card) border-2 border-dashed p-5",
        over ? "border-link bg-tint" : "border-field",
      )}
    >
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="inline-flex min-h-12 items-center gap-2 rounded-(--radius-btn) bg-navy px-5 font-bold text-white hover:brightness-125 disabled:opacity-60"
      >
        <Upload aria-hidden="true" className="h-4 w-4" />
        {busy ? "Preparing…" : "Add media"}
      </button>
      <p className="mt-3 text-ui text-muted">
        Choose pictures, videos and files together, or drop them here. Each one is put in its own
        part. Pictures up to 12 MB; videos (MP4, WebM), PDF, PowerPoint and Word up to 25 MB.
      </p>
      <div className="mt-1 flex flex-wrap gap-x-6 text-ui">
        <button type="button" className={quiet} onClick={() => addBlank("videos", { link: "" })}>
          Add a YouTube link
        </button>
        <button type="button" className={quiet} onClick={() => addBlank("pieces")}>
          Add a picture with a title
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        aria-label="Media files"
        accept={MEDIA.flatMap(({ target }) => uploadExtensions[target]).join(",")}
        onChange={(event) => {
          const chosen = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (chosen.length > 0) void sort(chosen);
        }}
      />
      {problems.length > 0 ? (
        <ul role="alert" className="mt-2 text-ui font-semibold text-danger">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

const hasErrors = (errors: Map<string, string[]>, index: number) =>
  [...errors.keys()].some((path) => path.startsWith(`${index}.`));

/** A long list entry closes under its own title. A new one, which has no title yet, starts open. */
function Fold({
  on,
  title,
  invalid,
  children,
}: {
  on: boolean;
  title: Json | undefined;
  invalid: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(!title);
  if (!on) return <div className="flex flex-col gap-4">{children}</div>;
  return (
    <details open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer py-1 text-h4 font-bold">
        <span dir="auto">{typeof title === "string" && title ? title : "New album"}</span>
        {invalid ? <span className="text-ui text-danger"> needs fixing</span> : null}
      </summary>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </details>
  );
}

function ListField({
  field,
  value,
  onChange,
  errors,
  onUpload,
}: {
  field: FieldSchema;
  value: Json | undefined;
  onChange: (value: Json) => void;
  errors: Map<string, string[]>;
  onUpload?: (fieldName: string, result: UploadResult) => void;
}) {
  const entries = Array.isArray(value) ? (value as Record<string, Json>[]) : [];

  function move(index: number, step: number) {
    const copy = [...entries];
    [copy[index], copy[index + step]] = [copy[index + step], copy[index]];
    onChange(copy);
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.map((entry, index) => (
        <fieldset key={index} className="rounded-(--radius-card) border border-line p-4">
          <legend className="px-1 text-ui font-semibold text-muted">
            {field.label} {index + 1}
          </legend>

          <Fold on={field.folds === true} title={entry.title} invalid={hasErrors(errors, index)}>
            <Fields
              fields={field.fields ?? []}
              record={entry}
              errors={nest(errors, String(index))}
              onChange={(next) => onChange(entries.map((other, i) => (i === index ? next : other)))}
              onUpload={onUpload}
            />
          </Fold>

          <div className="mt-4 flex items-center gap-4 text-ui font-semibold text-muted">
            <button
              type="button"
              onClick={() => move(index, -1)}
              disabled={index === 0}
              className="inline-flex items-center gap-1 hover:text-ink hover:underline disabled:opacity-40"
            >
              <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" />
              Up
            </button>
            <button
              type="button"
              onClick={() => move(index, 1)}
              disabled={index === entries.length - 1}
              className="inline-flex items-center gap-1 hover:text-ink hover:underline disabled:opacity-40"
            >
              <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
              Down
            </button>
            <button
              type="button"
              onClick={() => onChange(entries.filter((_, i) => i !== index))}
              className="ml-auto inline-flex items-center gap-1 hover:text-danger hover:underline"
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        </fieldset>
      ))}

      {field.fromMedia ? null : (
        <button
          type="button"
          onClick={() => onChange([...entries, blankRecord(field.fields ?? [])])}
          className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-(--radius-btn) bg-tint px-4 text-ui font-bold hover:bg-line"
        >
          <Plus aria-hidden="true" className="h-3.5 w-3.5" />
          Add {field.label.toLowerCase().replace(/s$/, "")}
        </button>
      )}
    </div>
  );
}

/** An empty record for a new list entry or group, with the shape the schema asks for. */
export function blankRecord(fields: readonly FieldSchema[]): Record<string, Json> {
  const record: Record<string, Json> = {};

  for (const field of fields) {
    switch (field.kind) {
      case "chips":
      case "paragraphs":
      case "list":
      case "images":
        record[field.name] = [];
        break;
      case "checkbox":
        // Left out rather than set to false: `featured?: boolean` means absent, not "not featured".
        break;
      case "select":
        record[field.name] = field.options?.[0] ?? "";
        break;
      case "group":
        if (!field.optional) record[field.name] = blankRecord(field.fields ?? []);
        break;
      case "number":
        break;
      default:
        if (field.required) record[field.name] = "";
        break;
    }
  }

  return record;
}
