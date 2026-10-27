# TICKETS.md: build plan for "The Strategist" portfolio

This file splits the whole build into small tickets. **CLAUDE.md is the rulebook** (design, decisions, tech). **This file is the to-do list and the workflow.** **The `/mockups` folder holds the Google Stitch designs**, the visual reference for every section and panel. Read all three before starting any work.

**Which mockup goes with which ticket:**

| Mockup files in `/mockups`       | Tickets                                                                      |
| -------------------------------- | ---------------------------------------------------------------------------- |
| `01-home-*`                      | T-022 – T-024 (nav, progress bar, footer), T-040 – T-049 (all home sections) |
| `02-project-panel-*`             | T-061                                                                        |
| `03-training-ground-*`           | T-047, T-063                                                                 |
| `04-hobby-room-*`                | T-063, T-064                                                                 |
| `05-moments-*`                   | T-046, T-062                                                                 |
| No mockup (build from CLAUDE.md) | Document viewer T-050 – T-053, and everything that isn't visual              |

---

## How to work through the tickets (instructions for Claude)

1. **Pick the next ticket.** Choose the lowest-numbered ticket whose status is `todo` and whose dependencies are all `done`. Unless the owner names a ticket, never start one whose dependencies aren't done.
2. **Mark it `in-progress`** in the table at the top of its phase before writing code.
3. **Read what the ticket points to:** the CLAUDE.md sections it references, and the mockups in `/mockups` (section 15 of CLAUDE.md). If a mockup is missing, build from CLAUDE.md and say so in your reply.
4. **Do only that ticket.** If you find extra work, add it as a new ticket (next free number in the right phase, status `todo`) instead of doing it now. Fixing something that blocks the current ticket is the only exception.
5. **Check the Definition of done** (below) and every acceptance criterion in the ticket.
6. **Mark it `done`**, and add a one-line note in the ticket's `Notes:` field with anything the next ticket should know.
7. **Commit** using the format in "Git workflow", then **stop and report** to the owner:
   - what was built
   - how to see it (which section, or `pnpm dev` then which URL or hash)
   - any open question or anything blocked
     Then wait for the owner before starting the next ticket, unless they said "continue" or "do the next N tickets".
8. **If you're blocked** (missing content, an account, a decision), set the status to `blocked`, write the reason in `Notes:`, and move on to the next unblocked ticket. Don't invent real personal data. Use placeholders marked `// TODO(content)`.
9. **If a decision changes**, update CLAUDE.md (including its decision log) in the same commit.

### Statuses

`todo` · `in-progress` · `blocked` · `review` (the owner needs to look) · `done`

### Sizes

`S` under about 1 hour · `M` about 1–3 hours · `L` about 3–6 hours. Split any ticket bigger than `L`.

### Definition of done (applies to every ticket)

- [ ] `pnpm lint && pnpm typecheck && pnpm build` pass with no new warnings.
- [ ] Checked at **390px and 1440px**, in **light and dark**.
- [ ] Uses only design tokens (no hard-coded hex values) and the shared components.
- [ ] Keyboard usable, with visible focus, correct ARIA, and `alt` text where needed.
- [ ] Respects `prefers-reduced-motion`.
- [ ] No layout shift when lazy content loads (skeleton height matches).
- [ ] Copy and data come from `/content`; placeholders are marked `// TODO(content)`.
- [ ] Matches the mockup layout where one exists; any differences are explained in the report.

### Git workflow

- Branch per ticket: `ticket/T-042-moments-section`.
- Commit message: `T-042: Moments section with moment cards` plus a short body. One ticket per commit or PR.
- Never commit secrets. Keep `GITHUB_TOKEN` and email keys in `.env.local`, and list them in `.env.example`.
- Merge to `main` only after the owner approves (`review` → `done`).

---

## Overview

| Phase | Goal                                    | Tickets       |
| ----- | --------------------------------------- | ------------- |
| 0     | Project setup                           | T-001 – T-004 |
| 1     | Foundation: tokens, fonts, theme, shell | T-010 – T-014 |
| 2     | Shared UI and chalk system              | T-020 – T-024 |
| 3     | Lazy loading and scroll infrastructure  | T-030 – T-033 |
| 4     | Home page sections                      | T-040 – T-049 |
| 5     | Document viewer (CV and certificates)   | T-050 – T-053 |
| 6     | Overlay panels                          | T-060 – T-064 |
| 7     | Live stats                              | T-070 – T-075 |
| 8     | Contact form                            | T-080 – T-081 |
| 9     | Motion polish                           | T-090 – T-092 |
| 10    | Accessibility, performance, SEO         | T-100 – T-104 |
| 11    | Real content and launch                 | T-110 – T-114 |

**Milestones**

- **M1, "Skeleton"** (end of phase 3): the full page structure with placeholder sections, theme toggle and lazy loading working.
- **M2, "Home complete"** (end of phase 4): every home section built with placeholder content.
- **M3, "Feature complete"** (end of phase 8): viewer, panels, live stats and contact working.
- **M4, "Launch"** (end of phase 11): real content, audited, deployed.

---

## Phase 0: Project setup

| ID    | Title                               | Size | Depends on | Status |
| ----- | ----------------------------------- | ---- | ---------- | ------ |
| T-001 | Create the Next.js project          | S    | —          | done   |
| T-002 | Install core libraries              | S    | T-001      | done   |
| T-003 | Lint, format and type-check scripts | S    | T-001      | done   |
| T-004 | Folder structure and design folder  | S    | T-001      | done   |

**T-001: Create the Next.js project**

- Next.js App Router + TypeScript + Tailwind + ESLint, using pnpm. `src` directory: no (use the structure in CLAUDE.md §4).
- Acceptance: `pnpm dev` shows a blank page, and `pnpm build` passes.
- Notes: Next.js 16.4.3, React 19.3, Tailwind v4, Turbopack. `create-next-app` refuses a non-empty folder, so it was scaffolded into a temp subfolder and moved up. pnpm was not installed on this machine; installed globally via npm. Tailwind v4 has no `tailwind.config.ts`: theme mapping is CSS-first via `@theme` in `styles/globals.css`, which matters for T-010. The generated `AGENTS.md` was deleted because CLAUDE.md is the rulebook. **Windows fix:** the project sits directly under a drive root, and `next dev` watches the project folder as a "missing" path, which makes watchpack scan the drive root and lstat `D:\System Volume Information`. That returns EINVAL, and watchpack reports every code except ENOENT, EPERM, EACCES and EBUSY, so it printed `Watchpack Error (initial scan)` on every start. A pnpm patch (`patches/next@16.4.3.patch`, wired up in `pnpm-workspace.yaml`) adds EINVAL to that tolerated list. Run `pnpm install` after cloning so the patch applies. The patch can be dropped entirely if the project ever moves one level below the drive root, for example `D:\dev\portfolio`, because the watcher would then scan that folder instead of the drive root.

**T-002: Install core libraries**

- `framer-motion`, `next-themes`, `lucide-react`, `clsx`, `tailwind-merge`, `@next/mdx` (or `next-mdx-remote`), `react-pdf`.
- Don't install chart or lightbox libraries yet. They come with their tickets.
- Acceptance: all imports resolve, and the build passes.
- Notes: Installed `framer-motion` 14.6, `next-themes` 0.4.6, `lucide-react` 1.61, `clsx`, `tailwind-merge`, `@next/mdx` with `@mdx-js/loader` and `@mdx-js/react`, and `react-pdf` 11. Verified every import resolves with a throwaway file, then deleted it. MDX is installed but **not yet wired into `next.config.ts`**, and `@types/mdx` is not installed: do both in the ticket that first imports an `.mdx` file. No chart or lightbox library, per the ticket.

**T-003: Lint, format and type-check scripts**

- Add the `lint`, `typecheck` and `format` scripts from CLAUDE.md §16, plus Prettier with the Tailwind class-sorting plugin.
- Acceptance: all scripts run cleanly.
- Notes: Added `typecheck`, `format` and `format:check`; `lint` and `build` already existed. Prettier uses `prettier-plugin-tailwindcss` with `tailwindStylesheet` pointing at `styles/globals.css` (required by Tailwind v4). `CLAUDE.MD` and `TICKETS.MD` are in `.prettierignore` so formatting never churns the rulebook. Package name changed from `scaffold-tmp` to `portfolio`.

**T-004: Folder structure and design folder**

- Create every folder from CLAUDE.md §4 and §15 (`/mockups`, `/mockups/code`, `/mockups/notes.md`), plus `.env.example` and a `README.md` linking to CLAUDE.md and TICKETS.md.
- Acceptance: the structure matches CLAUDE.md, and `/mockups` isn't included in the build.
- Notes: Every folder from section 4 exists, with `.gitkeep` in the empty ones. `globals.css` moved from `app/` to `styles/` to match section 4, so it carries `@source` directives for `app`, `components`, `content` and `lib` (Tailwind v4 scans from the stylesheet's folder). Verified utilities still generate. `mockups` is excluded in `tsconfig.json` and `eslint.config.mjs`. `.gitignore` now un-ignores `.env.example`. The two API route files were left out: they belong to T-070 and T-080. **The mockups do not match section 15**: only `light.png`, `dark.png` and `design.md` exist, so `mockups/notes.md` records what is missing and every home-section ticket must be built from CLAUDE.md alone.

---

## Phase 1: Foundation

| ID    | Title                               | Size | Depends on   | Status |
| ----- | ----------------------------------- | ---- | ------------ | ------ |
| T-010 | Design tokens and Tailwind mapping  | M    | T-002        | done   |
| T-011 | Fonts (Sora, Manrope, Caveat)       | S    | T-010        | done   |
| T-012 | Theme provider and toggle           | M    | T-010        | done   |
| T-013 | Content model and placeholder data  | M    | T-004        | done   |
| T-014 | Page shell with all section anchors | S    | T-010, T-013 | done   |

**T-010: Design tokens and Tailwind mapping**

- Add every color token from CLAUDE.md §5 to `styles/globals.css` (light on `:root`, dark on `.dark`), and map them in the Tailwind config (`bg-page`, `bg-board`, `text-ink`, `text-muted`, `border-line`, `bg-gold`, etc.). Add radius and spacing values as well.
- Acceptance: a temporary test block renders all tokens correctly in both themes, and it's deleted afterwards.
- Notes: Tailwind v4 is CSS-first, so there is no `tailwind.config.ts`. Tokens live on `:root` and `.dark` in `styles/globals.css` and are mapped with `@theme inline`. The `--border` token is exposed as `line` (`border-line`) so it does not collide with Tailwind's own `border` utility. `@custom-variant dark (&:where(.dark, .dark *))` is required, otherwise `dark:` would follow the OS media query instead of the class next-themes sets. Also added `--container-content` (1200px), `--container-prose` (65ch), `--radius-card`, a gold focus ring, and the reduced-motion block. Verified by grepping the compiled stylesheet rather than a temporary block: `.bg-board`, `.text-gold` and the `.dark` token overrides are all generated, so no test block was left behind.

**T-011: Fonts**

- Load the fonts with `next/font/google` as CSS variables, with fallbacks. Add Tailwind `font-display`, `font-body` and `font-chalk`, plus the type scale from §5.
- Acceptance: no layout shift from font loading, and each font is visible where it's used.
- Notes: Sora, Manrope and Caveat load through `next/font/google` with `display: swap` and explicit fallbacks, which is what avoids the shift. Exposed as `font-display`, `font-body` and `font-chalk`. The type scale is in `@theme`: the plain token is the mobile size and the `-lg` token the desktop one, for example `text-h2 md:text-h2-lg`. Only the weights listed in CLAUDE.md section 5 are requested.

**T-012: Theme provider and toggle**

- `next-themes` (class, system default, remembered). Build the `ThemeToggle` "floodlight switch" (sun/moon) with a 200ms fade.
- Acceptance: no wrong-theme flash on reload, the toggle is keyboard accessible, and it has an `aria-label`.
- Notes: `suppressHydrationWarning` is already on both `<html>` and `<body>` in `app/layout.tsx`, so `next-themes` writing the theme class on the client will not warn. It was added early because browser extensions (Grammarly, Night Eye) inject attributes on those two elements and tripped the same warning. The toggle renders **both** icons and lets `dark:hidden` / `dark:block` choose, instead of the usual `mounted` flag: the React Compiler lint rule `react-hooks/set-state-in-effect` rejects `useEffect(() => setMounted(true))`, and the CSS approach has no mismatch and no flash either way. The current theme is read inside the click handler, never during render. The 200ms fade is the `.theme-fade` class on `<body>`.

**T-013: Content model and placeholder data**

- Write typed files in `/content`: `profile.ts` (name, title, tagline, about, photo, cv, socials), `skills.ts`, `journey.ts`, `moments.ts` (the `Moment` type from §7), `rooms/*.ts`, `platforms.ts` (handles and static fallback stats), and 3–4 `projects/*.mdx` with the frontmatter from §7. All placeholder content gets `// TODO(content)`.
- Add a placeholder photo, a placeholder CV PDF and 2 placeholder certificates (one PDF, one image), each with a thumbnail.
- Acceptance: everything type-checks, and the fixed texts from CLAUDE.md §12 are exact.
- Notes: Added `profile.ts`, `skills.ts`, `journey.ts`, `moments.ts`, `platforms.ts`, `rooms/index.ts`, `lib/stats/types.ts` and three `projects/*.mdx`. Both fixed texts are exact and verified in the rendered HTML. Placeholder binaries are generated, not photographed: solid board-blue PNGs with chalk stripes for the photo, moment photos, project covers and certificate thumbnails, plus two hand-built valid PDFs (a two-page CV so the viewer's page counter can be tested, and a one-page certificate). Thumbnails are PNG, not WebP; convert when real files arrive. MDX is still **not** wired into `next.config.ts` and `@types/mdx` is not installed, because nothing imports an `.mdx` file yet. The rooms live in one `rooms/index.ts` rather than one file per room, which can be split when the room panels need it.

**T-014: Page shell with all section anchors**

- In `app/page.tsx`, add every section from §6 in order as a simple placeholder block with its `id`, a title and a fixed height. Wrap the page in `header`, `main` and `footer` landmarks.
- Acceptance: `/#moments` and every other anchor jumps to the right place.
- Notes: All nine anchors render and were verified in the served HTML: `top`, `about`, `toolkit`, `projects`, `cp`, `journey`, `moments`, `training`, `contact`. Landmarks are in place, each section has `aria-labelledby`, and `scroll-mt-20` keeps headings clear of the sticky header. The header here is a plain placeholder, not the real `Nav`: that is T-022, along with the progress bar in T-023. Chapter blocks carry fixed minimum heights so replacing them in phase 4 will not shift the layout. The hero also carries the circular photo with its gold ring and the "that's me" note (decision D7), because the note and its chalk arrow were pointing at nothing without it. The real hero work is still T-040.

---

## Phase 2: Shared UI and chalk system

| ID    | Title                         | Size | Depends on   | Status |
| ----- | ----------------------------- | ---- | ------------ | ------ |
| T-020 | Base UI components            | M    | T-011        | done   |
| T-021 | Chalk SVG components          | M    | T-010        | done   |
| T-022 | Nav (desktop and mobile menu) | M    | T-020, T-012 | done   |
| T-023 | Chapter progress bar          | M    | T-020        | done   |
| T-024 | Footer                        | S    | T-020        | done   |

**T-020: Base UI components**

- `Button` (gold primary, outlined, ghost; renders as a link or a button), `Chip`, `Card` (hover lift and gold border), `SectionHeader` (Caveat label, Sora title, optional "View all →"), `StatTile`, `Skeleton` (shimmer, respects reduced motion), and `Badge` (moment types).
- Acceptance: a temporary `/dev/ui` playground page shows every variant in both themes, and is deleted at T-114.
- Notes: Built `Button`, `Chip`, `Card`, `SectionHeader`, `StatTile`, `Skeleton` and `Badge`, plus `lib/cn.ts` (clsx with tailwind-merge). `Button` is one component that renders an anchor when given `href` and a button otherwise, with the two prop shapes kept apart in the types. The skeleton shimmer uses a `@keyframes shimmer` in `styles/globals.css` and is wrapped in `motion-safe:`, so reduced motion gets a plain tint block. The playground is at `/dev/ui`, is `noindex`, is linked from nowhere, and must be **deleted at T-114**.

**T-021: Chalk SVG components**

- `ChalkArrow` (curved, dashed, arrowhead), `ChalkCircle`, `ChalkX`, `ChalkO`, `PitchLines` (center circle and halfway line), `ChalkUnderline` (gold marker stroke). All use `stroke="var(--chalk)"` and `aria-hidden`, and accept size, rotation and `draw` (animate `pathLength`) props.
- Acceptance: they look hand-drawn rather than perfect, and stay subtle.
- Notes: `ChalkArrow`, `ChalkCircle`, `ChalkX`, `ChalkO`, `PitchLines` and `ChalkUnderline`, all taking `size`, `rotate`, `draw` and `strokeWidth`. Shared stroke settings live in `chalk-base.ts`. The paths are deliberately uneven: the circle overshoots where it closes and the X strokes miss their crossing point, so none of them read as a perfect geometric shape. `ChalkUnderline` is the one exception to the chalk stroke, because it is the gold highlighter mark under the hero title, so it is solid and uses `--gold`. Every shape is `aria-hidden`, verified against the served HTML: all 16 SVGs on the page carry it. `ChapterConnector` was added later and then rebuilt at D16 as the big between-chapter moment: about half a viewport tall, full container width, with a gold ball running along the head of the drawn line, a numbered destination station and an "up next" note, all fading in and out across the gap. Seven render, one before each chapter after the first. **The first version was invisible:** it used `--chalk`, which is white at 28% opacity and only reads on the dark board bands, so on the light page background it drew nothing. Routes on the page background now use `--line` with `--gold` for the travelled part, and CLAUDE.md section 7 records the rule. Every `useTransform` is created unconditionally at the top of the component and reduced motion is handled by passing plain numbers to `style`, so hook order never changes. The flip mirrors only the geometry, through a group transform, with station numbers placed at mirrored coordinates so text is never drawn backwards. **D17 ties the legs into one road:** each leg shows its from-station and to-station, so the numbers chain 1-2, 2-3, 3-4 down the page, and alternating the flip means a leg ending at x=1126 is followed by one starting at x=1130, four units apart on a 1200-wide canvas. Dashed stubs leave the bottom edge and enter the top edge at those same positions, so the road reads as passing behind each section. Verified in the served HTML: the pairs run 1 2, 2 3, 3 4, 4 5, 5 6, 6 7, 7 8, with three mirrored legs and fourteen stubs. The destination label was too small to read at the end of the line, so it is now two lines: "up next" as a small Caveat note above the chapter name at H2 in `--ink`. It is also positioned against a wrapper that matches the svg box exactly rather than the full-width container, so it sits beside its station instead of drifting to the page corner on wide screens, and it alternates sides with the leg.

**T-022: Nav**

- Per CLAUDE.md §7, Nav: monogram, links, theme toggle, "View CV" pill and download icon. While the Document viewer isn't built yet, "View CV" opens the PDF in a new tab. Leave a `// TODO(T-052)` for the switch to the viewer.
- Mobile: hamburger → full-screen board menu with focus trap and Esc to close.
- Acceptance: sticky, uses the safe-area top inset, and links smooth-scroll to their anchors.
- Notes: Monogram, chapter links, theme toggle, gold "View CV" pill and a separate download icon button. "View CV" opens the PDF in a new tab for now, with `TODO(T-052)` on both occurrences. The mobile menu is a real dialog: `aria-modal`, focus moved in on open, Tab and Shift+Tab cycled inside it, Esc closes it, focus returns to the hamburger, and body scroll is locked while it is open. Links come from the new `content/chapters.ts`, which the progress bar also reads, so the two can never drift apart. The desktop link row appears at `lg`, not `md`, because eight chapter names do not fit sooner. **Revised again (decision D21): the chapter link row is back** at `xl` and wider, using the short wording, marking the current chapter gold with `aria-current` and jumping through `scrollToChapter`. D14 had removed it because it duplicated the sticky route map, but D19 then removed that map, which left the full-screen menu as the only way to reach a chapter and put every jump two clicks away. The menu stays for below `xl`, where eight links plus the brand and controls do not fit. Earlier history: **(decision D14):** the desktop chapter link row was removed entirely. Distinct wording was not enough; two sticky bars listing the same eight chapters still read as two navbars. The route map below the nav is now the chapter navigation on every screen size, and the nav carries only the monogram, name, theme toggle, View CV pill and download button. The mobile hamburger menu keeps its links, using `navLabel`. CLAUDE.md section 7, section 6 and D5 were updated in the same change, with D14 added to the decision log.

**T-023: Chapter progress bar**

- Numbered circles joined by dashed lines, sticky under the nav, scrolls horizontally on mobile. Clicking a step jumps to its chapter. The active state comes from `useActiveChapter` (T-032). Until that's done, use a static active state.
- Acceptance: keyboard navigable, and has `aria-current` on the active step.
- Notes: An ordered list of links, so it is keyboard navigable with no extra work, with `aria-current` on the active step and an `aria-label` of "Chapter progress" on the nav. Passed steps get a solid gold connector, upcoming ones a dashed border. It is `sticky top-16`, which matches the nav's height of 64px; if the nav height changes, this has to change with it. The active chapter is hardcoded to the first one until `useActiveChapter` lands in T-032, and the component already takes an `activeId` prop for that. **Fixed after review:** the row used `md:w-full md:justify-between`, which let the flex items squeeze past their own width at desktop sizes, so the active circle was crushed into a sliver and a grey scrollbar sat right under the nav. It is now natural width, every station is `shrink-0`, and the `.no-scrollbar` utility hides the scrollbar when it does scroll. **REMOVED at D19.** `components/layout/ProgressBar.tsx` is deleted and the page no longer renders it. The road between chapters already carries the sense of place, and a permanent rail of small circles beside the content competed with it. Chapter jumping moved to the nav's full-screen menu, which is now shown at every width and marks the current chapter. If a persistent indicator is ever wanted again, the history below is why it was shaped the way it was. **Redesigned as a vertical route map (decisions D14 then D15):** a horizontal bar under the nav still read as a second navbar however it was styled, so the route now runs top to bottom, fixed down the left edge at `xl` and wider, with stations showing numbers only (D18): the name pill that popped out beside the rail cut across the page content, so the chapter name now lives in each link's accessible name as `sr-only` text and the road between chapters names every destination in full. Below `xl` the nav's full-screen menu takes over, so the hamburger moved from `lg:hidden` to `xl:hidden`. Numbered stations sit on a hand-drawn dashed chalk route, and the travelled part is redrawn in solid gold, now driven by the real scroll position through `useActiveChapter` (T-032). The gold overlay is the same path drawn twice: `pathLength={1}` normalises the path to length 1, so `strokeDasharray={1}` with an offset of `1 - fraction` reveals exactly that fraction regardless of the real geometry. The wave stretches to the container with `preserveAspectRatio="none"`, and each station sits at the centre of an equal-width cell, so the travelled fraction is `(activeIndex + 0.5) / chapters.length`. Stations carry `bg-page` so the dashed route does not show through them.

**T-024: Footer**

- "© 2026 Your Name · Built with strategy", social icons from `profile.ts`.
- Notes: **lucide-react v1 has removed every brand icon**, so there is no GitHub or LinkedIn mark to use. Confirmed against the package: zero exports match github or linkedin. The footer uses neutral stand-ins (Code, Briefcase, Mail, Trophy) and each link carries the real service name as both `aria-label` and `title`, so nothing is ambiguous. Swap in proper brand SVGs if the owner wants recognisable logos. External links open in a new tab with `rel="noopener noreferrer"`; the email link does not.

---

## Phase 3: Lazy loading and scroll infrastructure

| ID    | Title                             | Size | Depends on   | Status |
| ----- | --------------------------------- | ---- | ------------ | ------ |
| T-030 | `LazySection` wrapper             | M    | T-020, T-014 | done   |
| T-031 | Anchor jump to unloaded sections  | M    | T-030        | done   |
| T-032 | `useActiveChapter` hook           | S    | T-014        | done   |
| T-033 | Hash router for panels and viewer | M    | T-014        | done   |

**T-030: `LazySection` wrapper**

- Per CLAUDE.md §8: always render the `id` wrapper; use an IntersectionObserver with `rootMargin: "400px 0px"`; show a skeleton at `minHeight` until the section mounts; load the section with `next/dynamic`.
- Acceptance: the Network tab shows section chunks loading while scrolling, and CLS stays under 0.05.
- Notes: **The acceptance criterion could not be met as written, and should not be.** Built the wrapper as specified first, then measured it. Chapters are server components: their markup is already in the payload the browser receives and they ship no client JavaScript, so `next/dynamic` split no chunk and the skeleton gate saved nothing. What it did do was take all eight chapters out of the crawlable DOM. On the production build, with the gate on, none of the eight chapters' text appeared outside the inlined payload script, which fights CLAUDE.md section 14. Removing the gate also made the prerendered page *smaller*, 59,131 bytes against 64,882, because the skeleton markup went away. So deferral is now opt-in through `defer`, and `LazySection` instead owns the anchor, the heading association, the scroll offset and an `onVisible` signal for expensive work such as fetching live stats. Sections are imported directly. Use `defer` and `next/dynamic` for sections that genuinely cost client JavaScript, such as the charts in T-044. Recorded as D20 in CLAUDE.md, which revises D3 and section 8. Eight stub section components were created under `components/sections/` for phase 4 to fill in.

**T-031: Anchor jump to unloaded sections**

- When a nav or progress link targets a section that hasn't loaded, preload it, wait for mount, then scroll. Also handle opening `/#journey` directly.
- Acceptance: jumping from the top straight to Contact lands exactly on Contact.
- Notes: `lib/scrollToChapter.ts` asks the section to mount, then waits for its height to stop changing between frames before scrolling, with a 600ms deadline so it can never hang. That ordering is the point: a plain anchor jump to a section still showing a skeleton lands on the skeleton and the page then shifts under you when the real content arrives. Menu links call it instead of following the href, leaving modified clicks to the browser. A deferred section also mounts on a matching `#hash` at load and on `hashchange`. After D20 most sections are not deferred, so the path rarely triggers today, but it stays correct for the sections that will opt in.

**T-032: `useActiveChapter` hook**

- Tracks which chapter is in view for the progress bar and the nav highlight.
- Notes: Brought forward out of phase 3 because the vertical route map (D15) is useless without it. `lib/useActiveChapter.ts` uses an IntersectionObserver whose root margin (`-30% 0px -65% 0px`) squeezes the viewport to a thin band about a third down the screen. A chapter is active while it crosses that band, which stops short sections stealing the highlight and stops neighbours fighting over it mid-scroll. When the band is empty between two sections the previous chapter stays active, so the map never goes blank. Matches are taken in document order, so scrolling up and down settle on the same chapter. After D19 removed the route map, the hook is consumed by the nav's full-screen menu, which marks the chapter you are currently in.

**T-033: Hash router for panels and viewer**

- A small client store that reads and writes `location.hash` for `#project-{slug}`, `#room-{id}`, `#moments`, `#cv` and `#cert-{id}`. It opens the right overlay, supports back and forward, and clears the hash on close.
- Acceptance: opening `/#cv` directly opens the CV once the viewer exists. Until then, it logs a TODO.
- Notes: `lib/useHashRoute.ts` parses `#project-{slug}`, `#room-{id}`, `#moments`, `#cv` and `#cert-{id}`, and returns null for anything else so ordinary chapter anchors are left alone. Opening pushes a history entry, so Back closes the overlay; closing restores the path without leaving a bare `#` in the address bar. `OverlayRouter` is mounted on the page and logs what it would open, carrying `TODO(T-050, T-060)`. All seven parse cases verified, including that `#journey` is correctly **not** treated as an overlay.

> **Milestone M1: Skeleton.** Ask the owner to review before phase 4.

---

## Phase 4: Home page sections

Each section ticket: build it to match its mockup and CLAUDE.md §6, load it through `LazySection` with a matching skeleton, and add the scroll reveal from §9.

| ID    | Title                                             | Size | Depends on   | Status |
| ----- | ------------------------------------------------- | ---- | ------------ | ------ |
| T-040 | Hero                                              | L    | T-021, T-022 | done   |
| T-041 | Chapter 1 · Who I am                              | M    | T-030        | done   |
| T-042 | Chapter 2 · Toolkit                               | S    | T-030        | done   |
| T-043 | Chapter 3 · Featured projects                     | M    | T-030        | done   |
| T-044 | Chapter 4 · Competitive programming (static data) | L    | T-030        | done   |
| T-045 | Chapter 5 · Journey timeline                      | M    | T-030, T-021 | done   |
| T-046 | Chapter 6 · Moments (home)                        | L    | T-030        | done   |
| T-047 | Chapter 7 · Training ground                       | M    | T-030, T-021 | done   |
| T-048 | Chapter 8 · Contact (layout only)                 | M    | T-030        | done   |
| T-049 | Chapter connectors (play-lines between chapters)  | M    | T-021, T-041 | done   |

**T-040: Hero**

- Board band with chalk background, circular photo with gold ring and the "← that's me!" note, the "THE GAME PLAN" label, name, the exact title with a gold marker under "Competitive Programmer", tagline, interest pills, and two buttons. Loaded eagerly, photo with `priority`. Mobile: photo above the text.
- Includes the hero load sequence from §9, and must stay readable if JavaScript fails.
- Acceptance: LCP is the photo or the name, and the full hero is visible in the first frame at 1440px and 390px.
- Notes: Built as a **server component**. The load sequence runs on CSS keyframes (`rise`, `ring-in`) rather than Framer Motion, so the hero costs no client JavaScript, counts toward LCP immediately, and stays readable if the JavaScript never arrives. Framer would have left an inline `opacity: 0` and broken CLAUDE.md section 9's rule. The global reduced-motion block collapses the duration, so no extra handling was needed. Last delay plus duration is 1.1s, inside the 1.2s budget. The photo is `order-first` on mobile and `md:order-last` beside the text.

**T-041: Who I am**

- About paragraph and a 2×2 grid of `StatTile`s.
- Notes: The four numbers are **derived** in `content/stats.ts`, not typed in by hand: the project count from `projects.ts`, problems solved and contest rating from the `platforms.ts` fallbacks, and awards from the moments whose type is Award or Competition. They cannot drift out of step with the content they summarise.

**T-042: Toolkit**

- 4 cards with icon tiles and chips.
- Notes: Reuses `Card` and `Chip`, with the lucide icon chosen by the `icon` field on each skill group rather than hardcoded in the component.

**T-043: Featured projects**

- 3–4 cards from the project MDX frontmatter. "Case study →" sets `#project-{slug}` (the panel arrives in T-061), and "GitHub" is an external link.
- Notes: Card metadata comes from a typed `content/projects.ts` rather than being parsed out of the MDX frontmatter, because parsing it needs a YAML reader that is not installed. T-061 has to read the MDX bodies anyway, so **T-061 should wire MDX properly and make `projects.ts` derive from it**, instead of the two being kept in step by hand. Thumbnails are board-blue panels with chalk lines per section 6, not screenshots.

**T-044: Competitive programming (static data)**

- Stat card layout for Codeforces (rating, rank, rating chart), LeetCode (difficulty ring) and GitHub (heatmap), with a "Live" dot. Also the judge-style contest table (Δ rating in success or danger color) and topic chips. **Use the static fallback data from `platforms.ts`.** Live data arrives in phase 7.
- Charts are custom SVG. Add a chart library only if it's really needed, and import it inside this section only.
- Acceptance: every chart has a text summary for screen readers.
- Notes: Three hand-written SVG charts, no chart library: a rating polyline, a difficulty ring and a contribution heatmap. The ring draws each band as its own circle, with a dash array sized to that band's share and an offset starting where the previous band stopped, so the arcs meet exactly with no trigonometry. Every chart is `aria-hidden` with a real caption carrying the same numbers. The contest table has a caption and scoped headers, and rating changes use `--success` and `--danger`. **The cards read "Static sample data" instead of showing a Live dot**, because nothing here is live yet and the page must not claim otherwise; T-070 turns the dot on. Chess is deliberately absent (decision D8). Placeholder contest history and a deterministic contribution calendar were added to `platforms.ts`.

**T-045: Journey timeline**

- Horizontal on desktop, vertical on mobile, joined by a dashed chalk line. Type tags for Education, Experience, Activity and Volunteering.
- Notes: The joining line is a CSS dashed border, not an SVG, because it has to stretch to whatever the cards measure and a fixed viewBox cannot. It uses `--line`, not `--chalk`: this sits on the page background, where chalk white is invisible.

**T-046: Moments (home)**

- Exact subtitle from CLAUDE.md §12. 3–4 `MomentCard`s joined by a chalk line, using the full card spec in §7: photo, tilted polaroid certificate, badge, "The memory" in Caveat, skills chips.
- The polaroid and "View certificate" set `#cert-{id}`, and the photo sets an image-viewer hash (the viewer arrives in phase 5). "See all moments →" sets `#moments`.
- Acceptance: the polaroid hover straightens it and shows "View".
- Notes: `components/ui/MomentCard.tsx` implements the full card spec: photo first, certificate pinned as a polaroid at -6 degrees that straightens, scales and reveals a "View" label on hover, then badge, title, org, date, the memory in Caveat and the skills chips. The polaroid and the photo are **links**, not buttons, so they work before the viewer exists and can be opened in a new tab. The subtitle comes from `momentsSubtitle` in content, so it cannot be reworded here by accident. The panel link is `#moments-all`, not `#moments`, which would collide with the chapter's own anchor (decision D22).

**T-047: Training ground**

- Board band with pitch lines, 4 room cards (Football, Chess, Puzzles, Design) with "Enter room →" setting `#room-{id}`, plus 3 latest-post mini cards.
- Notes: The cards here are written out instead of reusing the shared `Card`. That component is built for the page background, and its surface and border tokens disappear against board blue. Added `content/posts.ts` with three placeholder posts; real ones become MDX later.

**T-048: Contact (layout only)**

- Split card: contact links with copy buttons (clipboard, with a fallback), the CV preview card ("View CV" sets `#cv`, plus "Download"), and the form UI with validation states. Submission arrives in T-080.
- Notes: The clipboard needs a secure context and permission, so failure is expected rather than exceptional: the button reports it and the result is announced through a polite live region, not just a colour change. The form validates on submit rather than on every keystroke, so nobody is told they are wrong while typing their first character; each field points at its own error with `aria-describedby` and the first invalid field takes focus. Submission is stubbed with a `TODO(T-080)` and says plainly that nothing was sent.

**T-049: Chapter connectors**

- `ChapterConnector` between chapters: a dotted play-arrow that draws as you scroll (`useScroll` and `pathLength`), ending in an arrowhead or an X/O. No more than 3–4 chalk elements per viewport.
- Acceptance: reduced motion shows the finished lines without animating.
- Notes: Delivered ahead of this ticket while reworking the navigation, as decisions D16 and D17. Seven legs, one before each chapter after the first, each about half a viewport tall, with the route drawing itself, a gold ball running along its head, a numbered destination station and an "up next" label. Reduced motion shows the finished state with nothing scroll-linked. See the T-021 notes for the detail, including the `--chalk` invisibility bug.

> **Milestone M2: Home complete.** Ask the owner to review the whole page on desktop and phone.

---

## Phase 5: Document viewer (CV and certificates)

| ID    | Title                         | Size | Depends on          | Status |
| ----- | ----------------------------- | ---- | ------------------- | ------ |
| T-050 | Viewer dialog shell           | M    | T-020, T-033        | todo   |
| T-051 | PDF mode (react-pdf)          | L    | T-050               | todo   |
| T-052 | Image mode with zoom and pan  | M    | T-050               | todo   |
| T-053 | Gallery navigation and wiring | M    | T-051, T-052, T-046 | todo   |

**T-050: Viewer dialog shell**

- Per CLAUDE.md §7, Document viewer: a modal (at most 1100px by 90vh on desktop, full screen on mobile), navy backdrop, a header with title and meta, Download, Open in new tab, Verify credential (when it exists) and Close (Esc, backdrop click). Focus trap and focus return. Loading skeleton and error state. Dynamically imported on first open, and prefetched on hover.
- Notes:

**T-051: PDF mode**

- `react-pdf` with the worker loaded lazily. All pages scroll vertically, with a page counter, zoom in/out and fit-to-width. It must work on iOS Safari and Android Chrome.
- Acceptance: a multi-page CV is fully readable on a phone.
- Notes:

**T-052: Image mode**

- Full-resolution image with scroll and pinch zoom, double-click or double-tap to zoom, and drag to pan.
- Notes:

**T-053: Gallery navigation and wiring**

- Prev/next arrows, ← / → keys, a thumbnail strip on desktop and swiping on mobile. Wire up every trigger in the CLAUDE.md "Where documents open from" table, including the Nav "View CV" (remove the `TODO(T-052)`). `#cv` and `#cert-{id}` deep links work.
- Notes:

---

## Phase 6: Overlay panels

| ID    | Title                             | Size | Depends on   | Status |
| ----- | --------------------------------- | ---- | ------------ | ------ |
| T-060 | Panel (drawer/sheet) shell        | M    | T-033        | todo   |
| T-061 | Project case study panel          | L    | T-060, T-043 | todo   |
| T-062 | Moments panel                     | L    | T-060, T-053 | todo   |
| T-063 | Room panel base and Football room | L    | T-060, T-047 | todo   |
| T-064 | Chess, Puzzles and Design rooms   | L    | T-063        | todo   |

**T-060: Panel shell**

- A full-height side drawer on desktop and a full-screen sheet on mobile. It's a dialog with focus trap, Esc to close and focus return, locks page scroll, and is driven by the hash router. Dynamically imported, and prefetched on trigger hover.
- Notes:

**T-061: Project case study panel ("match report")**

- MDX rendering. Header with device mockup, scoreboard facts row, The problem / The game plan (chalk flowchart) / Key plays / Result / What I learned, a gallery (opens the viewer in image mode) and "Next project →".
- Notes:

**T-062: Moments panel**

- CV preview card in the header, summary tiles, type filter chips, a "Filter by skill" dropdown, the featured moment, the full timeline of moment cards, and a "Skills I collected along the way" chip cloud sized by frequency.
- Acceptance: filters can be combined, and an empty filter result shows a friendly message with a "Clear filters" button.
- Notes:

**T-063: Room panel base and Football room**

- Shared room layout (hero, key stats, featured block, posts grid, "Other rooms"), posts from `posts/*.mdx` with tags, and a post reading view inside the panel.
- Football twist: a chalk pitch hero, a formation board with player dots and arrows, and a stats-app look. No real logos or players (D12).
- Notes:

**T-064: Chess, Puzzles and Design rooms**

- Chess: checkered corner, knight, rating badges (static for now, live in T-074), favourite games.
- Puzzles: sudoku-grid pattern, puzzle pieces, best solve times.
- Design: masonry gallery that opens the viewer in image mode.
- Notes:

---

## Phase 7: Live stats

| ID    | Title                                  | Size | Depends on                | Status |
| ----- | -------------------------------------- | ---- | ------------------------- | ------ |
| T-070 | Stats API route, types and caching     | M    | T-013                     | todo   |
| T-071 | Codeforces adapter                     | S    | T-070                     | todo   |
| T-072 | LeetCode adapter                       | M    | T-070                     | todo   |
| T-073 | GitHub adapter (contribution calendar) | M    | T-070                     | todo   |
| T-074 | lichess / chess.com adapter            | S    | T-070                     | todo   |
| T-075 | Connect live data to the UI            | M    | T-044, T-064, T-071–T-074 | todo   |

**T-070: Stats API route**

- `app/api/stats/[platform]/route.ts`, using the `PlatformStats` type and the caching from CLAUDE.md §11, with the fallback chain (live → last cached with `ok: false` → static values in `platforms.ts`). It never returns an error to the page.
- Notes:

**T-071 – T-074: Adapters**

- One file per platform in `lib/stats/`, using the endpoints in CLAUDE.md §11. Each one has a test with a saved sample response.
- LeetCode is unofficial: wrap it defensively.
- GitHub needs `GITHUB_TOKEN`. Without it, the adapter falls back gracefully.
- Status is `blocked` until the owner provides their handles. Use placeholders meanwhile.
- Notes:

**T-075: Connect live data to the UI**

- Fetch only when `#cp` or a room panel is visible. Skeleton cards while loading. Show "Live" or "last updated …", and the relative time "updated Xh ago".
- Notes:

---

## Phase 8: Contact form

| ID    | Title                           | Size | Depends on | Status |
| ----- | ------------------------------- | ---- | ---------- | ------ |
| T-080 | Contact API route and email     | M    | T-048      | todo   |
| T-081 | Spam protection and form states | S    | T-080      | todo   |

**T-080: Contact API route and email**

- `app/api/contact/route.ts` sends the message with the chosen email service (an open question in CLAUDE.md §18; `blocked` until the owner answers). Validates input on the server too.
- Notes:

**T-081: Spam protection and form states**

- A hidden honeypot field and basic rate limiting. States: sending, sent ("Message sent. I'll reply soon."), and error with a retry option. Inline field errors.
- Notes:

> **Milestone M3: Feature complete.** Owner review.

---

## Phase 9: Motion polish

| ID    | Title                           | Size | Depends on          | Status |
| ----- | ------------------------------- | ---- | ------------------- | ------ |
| T-090 | Section reveals and card hovers | S    | phase 4             | todo   |
| T-091 | Hero sequence fine-tuning       | S    | T-040               | todo   |
| T-092 | Reduced-motion audit            | S    | T-090, T-091, T-049 | todo   |

**T-090:** a consistent reveal (16px, 0.5s, once) everywhere, plus card hover (3px lift, gold border, chalk arrow). Remove any one-off animation variants.
**T-091:** the hero sequence is 1.2s or less and feels smooth.
**T-092:** with reduced motion turned on, nothing moves except opacity hovers, and every final state is visible.

---

## Phase 10: Accessibility, performance and SEO

| ID    | Title                         | Size | Depends on | Status |
| ----- | ----------------------------- | ---- | ---------- | ------ |
| T-100 | Accessibility audit and fixes | M    | M3         | todo   |
| T-101 | Performance audit and fixes   | M    | M3         | todo   |
| T-102 | Metadata, OG image, favicon   | S    | T-040      | todo   |
| T-103 | JSON-LD, sitemap, robots      | S    | T-102      | todo   |
| T-104 | 404 page and error boundaries | S    | T-020      | todo   |

**T-100:** keyboard-only pass through the whole page, panels and viewer. Screen reader pass. Contrast check in both themes (WCAG AA). Fix every issue found.
**T-101:** Lighthouse mobile performance 90 or higher, LCP under 2.5s, CLS under 0.05, initial JS about 120 KB gzipped or less. Check bundle splitting with `@next/bundle-analyzer`. Convert images to AVIF/WebP.
**T-102:** the title "Your Name · Software Developer & Competitive Programmer", a description, a 1200×630 OG image (the hero on board blue), and a favicon from the YN monogram.
**T-103:** a `Person` JSON-LD schema with `sameAs` links, plus `sitemap.xml` and `robots.txt`.
**T-104:** a themed 404 page ("Offside! This page doesn't exist.", with a button back to the home page), and error boundaries around each lazy section and panel, so one failure doesn't break the page.

---

## Phase 11: Real content and launch

| ID    | Title                               | Size | Depends on              | Status  |
| ----- | ----------------------------------- | ---- | ----------------------- | ------- |
| T-110 | Replace placeholder profile content | M    | owner content           | blocked |
| T-111 | Real projects and case studies      | L    | owner content           | blocked |
| T-112 | Real moments, certificates and CV   | M    | owner content           | blocked |
| T-113 | Real hobby posts and stats handles  | M    | owner content           | blocked |
| T-114 | Deploy to Vercel and final checks   | M    | T-110 – T-113, phase 10 | todo    |

**T-110 – T-113:** the owner supplies the content; Claude adds it, optimizes images, makes thumbnails for every document, and removes every `// TODO(content)` in that area. Before starting, ask the owner for the list in the "Content checklist" below.
**T-114:** deploy to Vercel, set the environment variables, connect the domain (if any), delete the `/dev/ui` playground, and run a final Lighthouse and accessibility pass on production. Then do a full click-through: every nav link, panel, certificate, CV view and download, live stat and the contact form.

### Content checklist for the owner

- [ ] Full name, initials, email, and social links (GitHub, LinkedIn)
- [ ] Profile photo (square, at least 800px)
- [ ] CV as a PDF
- [ ] About paragraph (3–4 lines)
- [ ] Skills list grouped into Languages, Frameworks, Data and tools, and Design
- [ ] 3–4 featured projects: problem, approach, features, results, screenshots, links
- [ ] Journey: education, experience, activities, volunteering (dates, places)
- [ ] Moments: for each one, a photo of the moment, the certificate (PDF or image), the story, the memory line, skills gained, and a verification link if one exists
- [ ] Handles: Codeforces, LeetCode, lichess and/or chess.com, GitHub (plus AtCoder or CodeChef if you have them)
- [ ] Hobby content: 1–3 posts or items per room
- [ ] Email service choice for the contact form, and the domain (if any)
