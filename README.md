# The Strategist

A one-page portfolio for a software developer and competitive programmer, themed as a coach's
tactics board.

## Read these first

- **[CLAUDE.md](./CLAUDE.MD)** is the rulebook: design tokens, decisions D1 to D23, tech stack,
  accessibility and performance targets. It wins over anything else, including the mockups.
- **[TICKETS.md](./TICKETS.MD)** is the build plan: the ticket list, the workflow for picking up a
  ticket, and the definition of done.
- **[mockups/](./mockups)** holds the Google Stitch designs, the visual reference for each section.
  See [mockups/notes.md](./mockups/notes.md) for what is and is not exported yet.

## Getting started

```
pnpm install
cp .env.example .env.local   # then fill in the values you need
pnpm dev
```

The site runs at http://localhost:3000. Everything lives on `/`; detail views open as overlay
panels with their own hash, such as `#project-matchday-stats`, `#moments-all` or `#cv`.

## Adding content: the studio

**Adding a certificate, a post, a project or a timeline entry does not mean editing code.** Run the
dev server and open **http://localhost:3000/studio**.

```
pnpm dev     # or: pnpm studio
```

The studio has a form for each collection: Moments, Projects, Posts, Journey, Toolkit and Profile.
It can create, edit, reorder, duplicate and delete records, and it uploads certificates, photos,
covers and the CV PDF straight into `/public`.

- **What it writes:** `content/data/*.json` and files in `/public`. The modules in `/content` import
  that JSON and own its TypeScript type, so the page keeps reading content exactly as before.
- **Commit it.** The studio edits files in this repository, not a database, so nothing is live until
  you commit and push. After each save it prints the `git add` and `git commit` lines for the files
  it touched.
- **Development only.** `/studio` and `/api/studio/*` answer 404 in a production build, because
  Vercel's filesystem is read-only at runtime and a public content editor would need authentication
  it has no reason to carry. If you cannot run the dev server, use **Export JSON** on a machine that
  can and commit the file.
- **What it will not change:** the job title and the moments subtitle are fixed by CLAUDE.md
  section 12 and live in code, and the photo's alt text is always "Portrait of {name}" to satisfy
  section 13.
- **Validation:** every save is checked against `lib/studio/schema.ts`, which is also what
  `pnpm check:content` runs on every build, so a hand-edited or badly merged JSON file fails the
  build with the field name rather than showing a blank card on the page.

Adding a new field is a one-line change in `lib/studio/schema.ts`: the form, the API validation and
the build check all read it.

## A patched dependency

`pnpm-workspace.yaml` applies `patches/next@16.4.3.patch`. It adds `EINVAL` to the list of
filesystem error codes watchpack already ignores, alongside `ENOENT`, `EPERM`, `EACCES` and
`EBUSY`. Without it, every `pnpm dev` on Windows prints
`Watchpack Error (initial scan): EINVAL ... System Volume Information`, because the project sits
directly under a drive root and the dev server watches the project folder's parent, which is the
drive root itself. Always install with pnpm so the patch is applied. The patch becomes unnecessary
if the project moves one level deeper, such as to `D:\dev\portfolio`.

## Commands

| Command              | What it does                                                   |
| -------------------- | -------------------------------------------------------------- |
| `pnpm dev`           | Local dev server, including the studio at `/studio`            |
| `pnpm studio`        | The same thing, named for what you are about to do             |
| `pnpm build`         | Production build                                               |
| `pnpm lint`          | ESLint                                                         |
| `pnpm typecheck`     | `tsc --noEmit`                                                 |
| `pnpm test`          | Node's test runner: the stats adapters against saved responses |
| `pnpm check:content` | Validates `content/data/*.json` against the studio schema      |
| `pnpm format`        | Prettier, with Tailwind class sorting                          |

`pnpm dev` and `pnpm build` first run `scripts/copy-pdfjs-assets.mjs`, which copies the pdf.js
worker, standard fonts and CMaps into `public/pdfjs` for the document viewer. That folder is
generated and git-ignored, so run one of them at least once after cloning.

Run `pnpm lint`, `pnpm typecheck` and `pnpm build` before finishing any ticket, then check the
result at 390px and 1440px in both light and dark.

## Stack

Next.js App Router with TypeScript, Tailwind CSS v4 with CSS-variable design tokens, Framer Motion,
next-themes, lucide-react and react-pdf for the document viewer. Package manager is pnpm.

Deployed free on **Vercel Hobby** at a `*.vercel.app` address, with no custom domain and nothing to
renew. Phase 13 adds **Neon Postgres** and **Vercel Blob** so the studio can be used from any device;
until then content is files in this repository. See CLAUDE.md section 20.

## Environment

Copy `.env.example` to `.env.local`, which lists every variable the project reads. `GITHUB_TOKEN`
powers the contribution heatmap and `NEXT_PUBLIC_SITE_URL` is the base for all metadata; the rest
belong to the deployed studio in phase 13 (Neon, Vercel Blob, Google sign-in). There is **no contact
form** (decision D26), so nothing sends email today. Never commit real values — the full table and
the reasoning are in [CLAUDE.md section 20](./CLAUDE.MD).
