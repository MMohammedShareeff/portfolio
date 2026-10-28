/**
 * Copies the pdf.js runtime assets the document viewer needs into /public/pdfjs (T-051).
 *
 * react-pdf needs two things at runtime that cannot be imported as modules:
 *   - the worker (pdf.worker.min.mjs), which pdf.js loads in a Worker from a URL;
 *   - standard_fonts/, which it fetches when a PDF uses one of the 14 standard fonts
 *     without embedding it. Most CVs exported from Word or LaTeX do exactly that.
 *   - cmaps/, needed by any PDF with CJK text. Cheap to copy, and a missing CMap is the kind of
 *     bug that only ever shows up in somebody else's certificate.
 *
 * The usual alternative is `new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url)` and
 * letting the bundler emit the asset. That works until it doesn't, and it fails differently in dev
 * and in production. A copied file is one hop that either exists or 404s (CLAUDE.md decision log,
 * 2026-10-27).
 *
 * /public/pdfjs is generated, so it is git-ignored. `pnpm dev` and `pnpm build` both run this first.
 */
import { cp, mkdir, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = path.join(projectRoot, "public", "pdfjs");

/**
 * pdfjs-dist is react-pdf's own dependency, pinned to an exact version. Under pnpm a transitive
 * dependency is not hoisted, so it is also a direct dependency here at that exact version, which
 * is what makes this resolve at all. If the two ever drift, the worker and the API disagree and
 * pdf.js throws at the moment the viewer opens, so the mismatch is reported here instead.
 */
const pdfjsRoot = path.dirname(require.resolve("pdfjs-dist/package.json"));
const reactPdfRoot = path.dirname(require.resolve("react-pdf/package.json"));

const worker = path.join(pdfjsRoot, "build", "pdf.worker.min.mjs");
const fonts = path.join(pdfjsRoot, "standard_fonts");
const cmaps = path.join(pdfjsRoot, "cmaps");

async function main() {
  const { version } = JSON.parse(await readFile(path.join(pdfjsRoot, "package.json"), "utf8"));
  const reactPdf = JSON.parse(await readFile(path.join(reactPdfRoot, "package.json"), "utf8"));
  const wanted = reactPdf.dependencies?.["pdfjs-dist"];

  if (wanted && wanted !== version) {
    console.error(
      `[copy-pdfjs-assets] react-pdf ${reactPdf.version} wants pdfjs-dist ${wanted}, but ` +
        `${version} is installed. Pin pdfjs-dist to ${wanted} in package.json.`,
    );
    process.exit(1);
  }

  // Remove first: a stale worker from an older pdfjs-dist is worse than a missing one, because the
  // API/worker version check fails at the point the viewer opens rather than here.
  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });

  await cp(worker, path.join(target, "pdf.worker.min.mjs"));
  await cp(fonts, path.join(target, "standard_fonts"), { recursive: true });
  await cp(cmaps, path.join(target, "cmaps"), { recursive: true });

  console.log(`pdfjs ${version} assets copied to public/pdfjs`);
}

main().catch((error) => {
  console.error("[copy-pdfjs-assets] failed:", error);
  process.exit(1);
});
