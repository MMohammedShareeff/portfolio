# The Strategist

A one-page portfolio for a software developer and competitive programmer, themed as a coach's
tactics board.

## Read these first

- **[CLAUDE.md](./CLAUDE.MD)** is the rulebook: design tokens, decisions D1 to D13, tech stack,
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
panels with their own hash, such as `#project-matchday-stats` or `#moments`.

## A patched dependency

`pnpm-workspace.yaml` applies `patches/next@16.4.3.patch`. It adds `EINVAL` to the list of
filesystem error codes watchpack already ignores, alongside `ENOENT`, `EPERM`, `EACCES` and
`EBUSY`. Without it, every `pnpm dev` on Windows prints
`Watchpack Error (initial scan): EINVAL ... System Volume Information`, because the project sits
directly under a drive root and the dev server watches the project folder's parent, which is the
drive root itself. Always install with pnpm so the patch is applied. The patch becomes unnecessary
if the project moves one level deeper, such as to `D:\dev\portfolio`.

## Commands

| Command          | What it does                          |
| ---------------- | ------------------------------------- |
| `pnpm dev`       | Local dev server                      |
| `pnpm build`     | Production build                      |
| `pnpm lint`      | ESLint                                |
| `pnpm typecheck` | `tsc --noEmit`                        |
| `pnpm format`    | Prettier, with Tailwind class sorting |

Run `pnpm lint`, `pnpm typecheck` and `pnpm build` before finishing any ticket, then check the
result at 390px and 1440px in both light and dark.

## Stack

Next.js App Router with TypeScript, Tailwind CSS v4 with CSS-variable design tokens, Framer Motion,
next-themes, lucide-react and react-pdf for the document viewer. Package manager is pnpm.

## Environment

Copy `.env.example` to `.env.local`. `GITHUB_TOKEN` powers the contribution heatmap, and the
contact form needs whichever email service the owner picks. Never commit real values.
