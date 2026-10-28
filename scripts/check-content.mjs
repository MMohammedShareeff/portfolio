/**
 * Validates every content/data/*.json against lib/studio/schema.ts (T-121).
 *
 * The studio validates what it saves, but JSON can also be hand-edited, merged badly, or left
 * behind when a field is renamed in the schema. This runs on `pnpm build`, so that fails here with
 * the field name rather than later with a blank card on the page.
 *
 * Node imports the TypeScript modules directly (type stripping), which is why schema.ts and
 * validate.ts have no path aliases and no runtime imports between them.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const { collections } = await import(`file:///${projectRoot}/lib/studio/schema.ts`);
const { validateCollection } = await import(`file:///${projectRoot}/lib/studio/validate.ts`);

let failed = false;

for (const collection of collections) {
  const file = path.join(projectRoot, collection.file);
  let parsed;

  try {
    parsed = JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    console.error(`✖ ${collection.file}: ${error.message}`);
    failed = true;
    continue;
  }

  const errors = validateCollection(collection, parsed);
  if (errors.length === 0) {
    const count = Array.isArray(parsed) ? `${parsed.length} ${collection.name}` : collection.name;
    console.log(`✓ ${collection.file} (${count})`);
    continue;
  }

  failed = true;
  console.error(`✖ ${collection.file}`);
  for (const error of errors) {
    console.error(`    ${error.path || "(record)"}: ${error.message}`);
  }
}

if (failed) {
  console.error("\nContent is invalid. Fix it in /studio, or edit the JSON and run this again.");
  process.exit(1);
}
