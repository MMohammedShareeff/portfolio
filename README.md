# The Strategist

A one-page portfolio for a software developer and competitive programmer, themed as a coach's
tactics board.

## Read these first

- **[CLAUDE.md](./CLAUDE.MD)** is the rulebook: design tokens, the decisions, tech stack,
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

## Changing content: the editor

Open **`/studio/`** on the live site, for example
`https://mmohammedshareeff.github.io/portfolio/studio/`, and unlock it with your GitHub key.

- **What you can change:** the page's sections (order, names, hiding, your own new ones), projects,
  profile and links, journey, moments and certificates, posts, hobby rooms, toolkit and stats.
- **Publish** saves everything you changed as one commit. GitHub then rebuilds the site, which takes
  a couple of minutes, and the editor tells you when it is live.
- **Only you can publish.** Anyone can open the page, but it is empty without a key, and only a key
  with write access to this repository works. If a key is ever lost or shared by mistake, delete it at
  https://github.com/settings/personal-access-tokens and make a new one.
- **Photos** are scaled down and converted in your browser before they are uploaded.

### Making a key

GitHub, Settings, Developer settings, Fine-grained tokens, Generate new token. Choose **Only select
repositories** and this one, then **Contents: Read and write** and **Actions: Read-only**.

After publishing from the editor, run `git pull` before you work on the code locally.

## Putting it online

1. The repository has to be **public** for GitHub Pages on a free account. Everything in it, history
   included, is then readable by anyone.
2. Settings, Pages, Source: **GitHub Actions**.
3. Push to `master`. `.github/workflows/deploy.yml` builds and publishes the site, and runs again every
   six hours to refresh the stats. GitHub pauses scheduled runs after 60 days with no commits; the
   Actions tab has a button to turn them back on.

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
| `pnpm dev`           | Local dev server                                               |
| `pnpm stats`         | Fetches the platform numbers into `public/data/stats`          |
| `pnpm preview`       | Serves the last build from `out`                               |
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

Exported as static files and served by GitHub Pages (decision D36). There is no server and no database.

`.env.example` lists the variables. None is needed to run the site locally.
