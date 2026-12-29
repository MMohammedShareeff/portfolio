/**
 * Validates studio content against the schema (T-121, CLAUDE.md section 19).
 *
 * The same function runs in three places: the form, so a mistake is caught before saving; the API
 * route, so a save can never write an invalid file; and `scripts/check-content.mjs`, so a hand
 * edit or a bad merge fails the build instead of the page.
 *
 * Plain TypeScript with one relative import, because Node runs this file directly from the check
 * script.
 */
import { RESERVED_SECTION_IDS, SECTION_KINDS, type Collection, type Field } from "./schema.ts";

export type ValidationError = {
  /** "2.skills" or "certificate.thumb": the record index, then the field path. */
  path: string;
  message: string;
};

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

function isRecord(value: unknown): value is Record<string, Json> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBlank(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/** A link is a full URL, an email, or a path inside the site. */
function isLink(value: string): boolean {
  return /^(https?:\/\/|mailto:|tel:|\/)/.test(value);
}

/** An uploaded file is always referenced by its public path, so it starts with a slash. */
function isPublicPath(value: string): boolean {
  return value.startsWith("/") && !value.includes("..");
}

function validateField(field: Field, value: Json | undefined, prefix: string): ValidationError[] {
  const path = prefix ? `${prefix}.${field.name}` : field.name;
  const errors: ValidationError[] = [];

  if (isBlank(value)) {
    // A group is handled below: an optional group that is absent is fine, but a present one still
    // has to be complete.
    if (field.required && field.kind !== "group") {
      errors.push({ path, message: `${field.label} is required.` });
    }
    if (field.kind !== "group") return errors;
  }

  switch (field.kind) {
    case "text":
    case "textarea":
      if (typeof value !== "string") errors.push({ path, message: `${field.label} must be text.` });
      else if (field.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
        errors.push({
          path,
          message: `${field.label} can only use lower-case letters, numbers and hyphens, like my-project.`,
        });
      }
      break;

    case "date":
      if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        errors.push({ path, message: `${field.label} must be a date, like 2026-03-21.` });
      } else if (Number.isNaN(new Date(value).getTime())) {
        errors.push({ path, message: `${field.label} is not a real date.` });
      }
      break;

    case "month":
      if (typeof value !== "string" || !/^\d{4}-\d{2}$/.test(value)) {
        errors.push({ path, message: `${field.label} must be a year and month, like 2026-10.` });
      }
      break;

    case "select":
      // With `optionsFrom` the list lives in another collection. A post left pointing at a deleted
      // room still shows with the other posts, so that is not worth failing a build over.
      if (typeof value !== "string" || (!field.optionsFrom && !field.options?.includes(value))) {
        errors.push({
          path,
          message: `${field.label} must be one of: ${field.options?.join(", ")}.`,
        });
      }
      break;

    case "url":
      if (typeof value !== "string" || !isLink(value)) {
        errors.push({
          path,
          message: `${field.label} must start with https://, mailto: or /.`,
        });
      }
      break;

    case "images":
      if (!Array.isArray(value)) {
        errors.push({ path, message: `${field.label} must be a list of image paths.` });
      } else {
        const bad = value.find((entry) => typeof entry !== "string" || !isPublicPath(entry));
        if (bad !== undefined) {
          errors.push({
            path,
            message: `${field.label} has an entry that is not a path inside /public: ${String(bad)}`,
          });
        }
      }
      break;

    case "image":
    case "file":
      if (typeof value !== "string" || !isPublicPath(value)) {
        errors.push({
          path,
          message: `${field.label} must be a path inside /public, like /certificates/name.pdf. Upload a file to fill it in.`,
        });
      }
      break;

    case "number":
      if (typeof value !== "number" || Number.isNaN(value)) {
        errors.push({ path, message: `${field.label} must be a number.` });
      }
      break;

    case "checkbox":
      if (typeof value !== "boolean") {
        errors.push({ path, message: `${field.label} must be true or false.` });
      }
      break;

    case "chips":
    case "paragraphs":
      if (!Array.isArray(value) || value.some((entry) => typeof entry !== "string")) {
        errors.push({ path, message: `${field.label} must be a list of text entries.` });
      } else if (value.some((entry) => (entry as string).trim() === "")) {
        errors.push({ path, message: `${field.label} has an empty entry.` });
      }
      break;

    case "group": {
      if (isBlank(value) || value === undefined) {
        if (!field.optional) {
          errors.push({ path, message: `${field.label} is required.` });
        }
        break;
      }
      if (!isRecord(value)) {
        errors.push({ path, message: `${field.label} must be a group of fields.` });
        break;
      }
      errors.push(...validateFields(field.fields ?? [], value, path));
      break;
    }

    case "list": {
      if (!Array.isArray(value)) {
        errors.push({ path, message: `${field.label} must be a list.` });
        break;
      }
      value.forEach((entry, index) => {
        if (!isRecord(entry)) {
          errors.push({ path: `${path}.${index}`, message: `Entry ${index + 1} is not a group.` });
          return;
        }
        errors.push(...validateFields(field.fields ?? [], entry, `${path}.${index}`));
        if (field.oneOf && field.oneOf.every((name) => isBlank(entry[name]))) {
          const names = (field.fields ?? [])
            .filter((child) => field.oneOf!.includes(child.name))
            .map((child) => child.label.replace(/^Or /, ""));
          errors.push({
            path: `${path}.${index}.${field.oneOf[0]}`,
            message: `Add one of these: ${names.join(", ")}.`,
          });
        }
      });
      break;
    }
  }

  return errors;
}

/** Whether a sibling's value is the one, or one of the ones, a field is waiting for. */
export function matches(wanted: string | readonly string[], value: Json | undefined): boolean {
  return typeof wanted === "string" ? value === wanted : wanted.some((entry) => entry === value);
}

function validateFields(
  fields: readonly Field[],
  record: Record<string, Json>,
  prefix: string,
): ValidationError[] {
  const errors: ValidationError[] = [];

  for (const field of fields) {
    if (field.showIf && !matches(field.showIf.is, record[field.showIf.field])) continue;
    errors.push(...validateField(field, record[field.name], prefix));
  }

  // An unknown key is a real problem rather than a harmless extra: it means the JSON and the schema
  // have drifted, so something is either not being saved or not being shown.
  const known = new Set(fields.map((field) => field.name));
  for (const key of Object.keys(record)) {
    if (!known.has(key)) {
      errors.push({
        path: prefix ? `${prefix}.${key}` : key,
        message: `“${key}” is not a field of this record. Remove it, or add it to lib/studio/schema.ts.`,
      });
    }
  }

  return errors;
}

/** Validates one record. `prefix` is its index in the collection, or "" for a single record. */
export function validateRecord(
  collection: Collection,
  record: unknown,
  prefix = "",
): ValidationError[] {
  if (!isRecord(record)) {
    return [{ path: prefix, message: `A ${collection.singular} must be a group of fields.` }];
  }
  return validateFields(collection.fields, record, prefix);
}

/** Validates a whole collection: the records, and the uniqueness of their ids. */
export function validateCollection(collection: Collection, value: unknown): ValidationError[] {
  if (collection.single) {
    return validateRecord(collection, value);
  }

  if (!Array.isArray(value)) {
    return [{ path: "", message: `${collection.title} must be a list of ${collection.title}.` }];
  }

  const errors: ValidationError[] = [];
  const seen = new Map<string, number>();

  value.forEach((record, index) => {
    errors.push(...validateRecord(collection, record, String(index)));

    const idField = collection.idField;
    if (!idField || !isRecord(record)) return;
    const id = record[idField];
    if (typeof id !== "string" || id.trim() === "") return;

    if (collection.name === "sections") {
      const builtIn = (SECTION_KINDS as readonly string[]).includes(id);
      if (record.kind !== "custom" && id !== record.kind) {
        errors.push({
          path: `${index}.kind`,
          message: "A built-in section keeps its own link name.",
        });
      } else if (record.kind === "custom" && (builtIn || RESERVED_SECTION_IDS.test(id))) {
        errors.push({
          path: `${index}.id`,
          message: `“${id}” is already used by the site itself. Pick another link name.`,
        });
      }
    }

    const first = seen.get(id);
    if (first !== undefined) {
      errors.push({
        path: `${index}.${idField}`,
        message: `“${id}” is already used by ${collection.singular} ${first + 1}. Ids have to be unique, because they are links.`,
      });
    } else {
      seen.set(id, index);
    }
  });

  return errors;
}

/** Groups errors by record index, for the form's per-record summary. */
export function errorsByRecord(errors: readonly ValidationError[]): Map<number, ValidationError[]> {
  const grouped = new Map<number, ValidationError[]>();
  for (const error of errors) {
    const index = Number.parseInt(error.path, 10);
    const key = Number.isNaN(index) ? -1 : index;
    const list = grouped.get(key) ?? [];
    list.push(error);
    grouped.set(key, list);
  }
  return grouped;
}
