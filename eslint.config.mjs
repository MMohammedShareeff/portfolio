import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // The same build, into its own folder so it cannot disturb a running dev server (T-149).
    ".next-verify/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Stitch mockups are reference only and never shipped (CLAUDE.md section 15).
    "mockups/**",
    // Generated: the pdf.js worker and fonts, copied in by scripts/copy-pdfjs-assets.mjs.
    "public/pdfjs/**",
  ]),
]);

export default eslintConfig;
