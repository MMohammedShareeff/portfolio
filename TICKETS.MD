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
| 7     | Live stats                              | T-070 – T-076 |
| 8     | Contact: email and links, no form (D26) | T-080 – T-082 |
| 9     | Motion polish                           | T-090 – T-092 |
| 10    | Accessibility, performance, SEO         | T-100 – T-104 |
| 11    | Real content and launch                 | T-110 – T-115 |
| 12    | Content studio (`/studio`), local        | T-120 – T-126 |
| 13    | Hosted studio: Neon, auth, dynamic parts | T-130 – T-137 |

**Milestones**

- **M1, "Skeleton"** (end of phase 3): the full page structure with placeholder sections, theme toggle and lazy loading working.
- **M2, "Home complete"** (end of phase 4): every home section built with placeholder content.
- **M3, "Feature complete"** (end of phase 8): viewer, panels, live stats and contact working.
- **M4, "Launch"** (end of phase 11): real content, audited, deployed.

Phase 12 is **not** sequenced after phase 11. It is the tool the owner uses to do phase 11's content
tickets at all, so it can be built as soon as it is wanted, and T-110 – T-113 are done through it.

Phase 13 is **last on purpose**, and that is the owner's instruction: finish the site on the dummy
data, deploy it, and only then move content into the database and put the studio online. Phase 13
also carries the content-model work that makes a *part* of a section addable (a fifth toolkit card
already works; a new room or post tag does not yet).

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
- Notes: Next.js 16.4.3, React 19.3, Tailwind v4, Turbopack. `create-next-app` refuses a non-empty folder, so it was scaffolded into a temp subfolder and moved up. pnpm was not installed on this machine; installed globally via npm. Tailwind v4 has no `tailwind.config.ts`: theme mapping is CSS-first via `@theme` in `styles/globals.css`, which matters for T-010. The generated `AGENTS.md` was deleted because CLAUDE.md is the rulebook. **Windows fix:** the project sits directly under a drive root, and `next dev` watches the project folder as a "missing" path, which makes watchpack scan the drive root and lstat `D:\System Volume Information`. That returns EINVAL, and watchpack reports every code except ENOENT, EPERM, EACCES and EBUSY, so it printed `Watchpack Error (initial scan)` on every start. A pnpm patch (`patches/next@16.5.3.patch`, wired up in `pnpm-workspace.yaml`) adds EINVAL to that tolerated list. Run `pnpm install` after cloning so the patch applies. The patch can be dropped entirely if the project ever moves one level below the drive root, for example `D:\dev\portfolio`, because the watcher would then scan that folder instead of the drive root.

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
- Notes: Card metadata comes from a typed `content/projects.ts` rather than being parsed out of the MDX frontmatter, because parsing it needs a YAML reader that is not installed. ~~T-061 should wire MDX properly and make `projects.ts` derive from it.~~ **Superseded by D29 at T-061:** the MDX files are gone and the collection is the single source for both the card and the case study, so there is nothing left to keep in step. Thumbnails are board-blue panels with chalk lines per section 6, not screenshots.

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
| T-050 | Viewer dialog shell           | M    | T-020, T-033        | done   |
| T-051 | PDF mode (react-pdf)          | L    | T-050               | review |
| T-052 | Image mode with zoom and pan  | M    | T-050               | review |
| T-053 | Gallery navigation and wiring | M    | T-051, T-052, T-046 | done   |

**T-050: Viewer dialog shell**

- Per CLAUDE.md §7, Document viewer: a modal (at most 1100px by 90vh on desktop, full screen on mobile), navy backdrop, a header with title and meta, Download, Open in new tab, Verify credential (when it exists) and Close (Esc, backdrop click). Focus trap and focus return. Loading skeleton and error state. Dynamically imported on first open, and prefetched on hover.
- Notes: `components/ui/DocumentViewer.tsx` is the shell, and it is **controlled**: the hash is the single source of truth for which document is open, so prev/next ask the caller to change the hash and the new index comes back as a prop. A deep link, Back, the arrow keys and the thumbnail strip therefore cannot disagree. The dialog behaviour moved into `lib/useDialog.ts` (focus in, Tab cycle, Esc, scroll lock, focus back to whatever was clicked), which T-060's panels will reuse; the nav menu from T-022 still has its own copy and can move over when it is next touched. Focus lands on the dialog itself, not its first control, because the first control is Download and Enter would have fired it. Loading and error states live in `DocumentStates.tsx` so the PDF and image modes fail identically; the error wording is the exact sentence from CLAUDE.md §7. **Left for T-100:** the page behind the dialog is not `inert`, so a screen reader can still reach it by virtual cursor. The focus trap covers keyboard use; doing it properly means a portal or the native `<dialog>` element. **Updated by T-060:** `useDialog` now keeps a stack, so the viewer opening over a panel takes the keyboard without the panel also hearing Esc.

**T-051: PDF mode**

- `react-pdf` with the worker loaded lazily. All pages scroll vertically, with a page counter, zoom in/out and fit-to-width. It must work on iOS Safari and Android Chrome.
- Acceptance: a multi-page CV is fully readable on a phone.
- Notes: `DocumentPdfView.tsx`, reached only through the viewer's own `next/dynamic` import, so pdf.js costs the home page nothing. **The worker and fonts are served from `/public/pdfjs`**, copied in by `scripts/copy-pdfjs-assets.mjs`, which `pnpm dev` and `pnpm build` run first; `standard_fonts/` matters because a CV exported from Word or LaTeX usually does not embed the standard 14, and `cmaps/` because a CJK certificate would otherwise render blank. `pdfjs-dist` is now a **direct** dependency pinned to 6.3.289: under pnpm a transitive dependency is not hoisted, so `require.resolve` could not find it, and the script fails loudly if react-pdf ever wants a different version, because an API/worker mismatch otherwise only shows up when a visitor opens the viewer. Fit-to-width is the base size (page width = scroller width), and the zoom steps multiply it, so a 390px phone needs no interaction at all. The page counter follows whichever page covers most of the scroller, through one `IntersectionObserver` rooted on it, which is the only reading of "which page am I on" that works while two pages are half visible. `<Page>` does not forward unknown props, so the per-page accessible name is on the wrapping `div` instead. The canvas keeps pdf.js's own white background in both themes: a document should look like paper, and a transparent canvas in dark mode is black text on navy. **Not verified in a real browser** (no browser in this environment): the build, types and lint pass, so the remaining risk is runtime, which is why this is `review`. Check at 390px that a two-page CV scrolls and that the counter reads 1 / 2 then 2 / 2.

**T-052: Image mode**

- Full-resolution image with scroll and pinch zoom, double-click or double-tap to zoom, and drag to pan.
- Notes: `DocumentImageView.tsx`, a plain `<img>` rather than `next/image`, because this view exists to show the original file at its real resolution, which is the opposite of what the optimizer does. One set of pointer-event handlers covers mouse, pen and touch; the only branch is pinch, which needs two pointers. Zoom is focal: it keeps whatever is under the cursor or between the fingers in place. Wheel zoom is registered by hand with `{ passive: false }`, because React's `onWheel` is passive and cannot `preventDefault`, which would scroll the page behind the dialog. A drag at zoom 1 is read as a **swipe** to the next document, but only when it is mostly horizontal and over 60px, so scrolling a tall certificate is never mistaken for one; once zoomed in, the same drag pans. There is no reset effect for zoom and pan: the viewer keys this component on the file path, so the next image remounts clean, which is also what the React Compiler lint rule wants. **Not verified in a real browser**, same reason as T-051: check pinch on a phone and double-tap in both directions.

**T-053: Gallery navigation and wiring**

- Prev/next arrows, ← / → keys, a thumbnail strip on desktop and swiping on mobile. Wire up every trigger in the CLAUDE.md "Where documents open from" table, including the Nav "View CV" (remove the `TODO(T-052)`). `#cv` and `#cert-{id}` deep links work.
- Notes: `lib/documents.ts` turns a hash into a gallery plus a starting index: `#cv` alone, `#cert-{id}` through every certificate, `#photo-{id}` through every moment photo. An id that does not exist resolves to `null`, so a stale link leaves the page alone instead of opening an empty dialog. `OverlayRouter` now renders the viewer (dynamically, first open only) and steps the gallery with `replaceState`, not `pushState`, which is why the new `replace` exists in `useHashRoute`: pushing would bury the page under one history entry per image, so Back would need pressing once per certificate looked at. Arrow keys wrap and are ignored while focus is in a field. The thumbnail strip is desktop only, as specified; the phone gets the swipe, the arrows and an "N of M" line instead, because the strip would eat the height the document needs. Triggers go through `components/ui/ViewerLink.tsx` (`ViewerLink`, `ViewerButton`), which are real anchors to the hash — they work before the chunk lands, open in a new tab, and leave a history entry Back undoes — and prefetch the viewer on hover, focus or touch. Wired: the nav pill (both the bar and the full-screen menu, where it also closes the menu), the contact CV card, and the moment card's polaroid, photo and "View certificate". Every `TODO(T-05x)` is gone. The moment-photo gallery walks **all** moments' photos rather than one moment's, because the content model has exactly one photo per moment; D13's "that moment's photos" becomes real if a moment ever gets a photo array.

---

## Phase 6: Overlay panels

| ID    | Title                             | Size | Depends on   | Status |
| ----- | --------------------------------- | ---- | ------------ | ------ |
| T-060 | Panel (drawer/sheet) shell        | M    | T-033        | review |
| T-061 | Project case study panel          | L    | T-060, T-043 | review |
| T-062 | Moments panel                     | L    | T-060, T-053 | review |
| T-063 | Room panel base and Football room | L    | T-060, T-047 | review |
| T-064 | Chess, Puzzles and Design rooms   | L    | T-063        | review |

**T-060: Panel shell**

- A full-height side drawer on desktop and a full-screen sheet on mobile. It's a dialog with focus trap, Esc to close and focus return, locks page scroll, and is driven by the hash router. Dynamically imported, and prefetched on trigger hover.
- Notes: `components/ui/Drawer.tsx`, named as CLAUDE.md §4 names it. One component for both shapes:
  full screen below `md`, and a right-edge drawer at `md` and up (`max-w-44rem`, or `56rem` with
  `size="wide"` for a case study). It takes a Caveat label, a title, a meta line, children and an
  optional `footer` pinned outside the scrolling area, which is where "Next project →" goes.
  **Stacking order matters:** the drawer is `z-55` and the document viewer `z-60`, because a panel's
  gallery opens a document over the top of it.
  **`lib/useDialog.ts` now keeps a stack of open dialogs**, which it needed before anything could
  nest: with the viewer opened from inside a panel, one Esc closed both and two focus traps fought
  over Tab. Only the top dialog handles the keyboard; the ones underneath keep their scroll lock and
  their focus return, and take over again when it closes. Restoring `body.overflow` is now
  conditional for the same reason, so closing an inner dialog does not unlock the page behind an
  outer one. Tab also pulls focus back in when it has been handed to a trigger underneath.
  The slide is CSS (`sheet-in` from the bottom, `drawer-in` from the right, `fade-in` for the
  backdrop), not Framer Motion: a one-shot entrance with no state, and the global reduced-motion
  block already collapses it.
  **`OverlayRouter` now owns every overlay**: `#project-{slug}`, `#room-{id}`, `#moments-all` and the
  three viewer hashes, each `next/dynamic` with `ssr: false` so nothing ships to the home page.
  Triggers go through the new `components/ui/PanelLink.tsx`, which prefetches the right panel chunk
  on hover, focus or touch, using the same import specifiers as the router so the chunk is shared.
  Wired into the three real triggers: "Case study", "Enter room" and "See all moments". Every
  `TODO(T-061/062/063)` on those triggers is gone.
  **Three panel stubs were created ahead of their tickets**, the way T-030 created the section stubs
  for phase 4, because the shell needs consumers to be testable: `ProjectPanel.tsx` (facts, result
  tiles, stack, repo and demo links, next project in the footer), `RoomPanel.tsx` (intro, key stat,
  this room's posts, other rooms) and `MomentsPanel.tsx` (the CV preview card and every moment).
  Each carries a dashed placeholder note and a TODO for the ticket that finishes it. Moving between
  projects or rooms inside an open panel **pushes** history, so Back returns to the previous one
  rather than closing the panel.
  `lucide-react` v1 has no brand icons (see T-024), so the repository link uses `GitBranch` and says
  "Repository" in words.
  **`review`, not `done`:** an unknown slug or room id renders nothing, the build, types and lint are
  clean, and all eight triggers were verified in the served HTML, but this environment has no browser.
  What to check: the drawer geometry at 390px and 1440px in both themes, Esc and backdrop closing,
  focus returning to the trigger, and that the page behind does not scroll.

**T-061: Project case study panel ("match report")**

- MDX rendering. Header with device mockup, scoreboard facts row, The problem / The game plan (chalk flowchart) / Key plays / Result / What I learned, a gallery (opens the viewer in image mode) and "Next project →".
- Notes: Every section is built, in that order, plus a "Built with" block carrying the stack chips and
  the repository and demo links. **The one thing not done as written is the MDX**, and it could not be:
  decision **D29**. A bundled MDX import has to be registered in code, the studio can only write JSON,
  and on Vercel it cannot write files at all (D25, D27), so each new project would have needed a commit
  before it could have a case study, which is the thing D23 exists to prevent. The case study is now
  fields on the `projects` collection (`role`, `timeline`, `team`, `problem[]`,
  `plan[{title,detail}]`, `plays[{title,detail}]`, `learned[]`, `gallery[]`), the three placeholder
  `.mdx` files are deleted with their prose migrated into `content/data/projects.json` by a script
  rather than retyped, and **a whole case study can now be written in the studio**. CLAUDE.md section
  7 needed almost no rewording, because it always described fields rather than prose.
  **This also supersedes T-043's note** about making `projects.ts` derive from MDX frontmatter: the
  dependency now points the other way, and the frontmatter that used to duplicate the card data is
  gone, so the two can no longer drift.
  The studio gained an **`images`** field kind for an ordered gallery (upload several at once,
  reorder, remove), with matching validation, so the gallery is editable like everything else.
  `ChalkArrow` gained a `tone` prop: the flowchart arrows sit on the page background, where `--chalk`
  is invisible, so they draw in `--line` (the rule in CLAUDE.md section 7 that D16 came from).
  Gallery images open the document viewer in image mode at `#photo-{slug}-{n}`, with the cover at
  `#photo-{slug}`; `lib/documents.ts` resolves both, and because a slug can contain hyphens, the
  trailing number is only read as an index when the part before it is a real project.
  **`review`, not `done`:** build, types, lint and `pnpm check:content` pass, and the data was
  verified through the studio API, but there is no browser here. What to check: the flowchart at 390px
  and 1440px, the device mockup in both themes, and that opening a gallery image leaves the panel open
  behind the viewer.

**T-062: Moments panel**

- CV preview card in the header, summary tiles, type filter chips, a "Filter by skill" dropdown, the featured moment, the full timeline of moment cards, and a "Skills I collected along the way" chip cloud sized by frequency.
- Acceptance: filters can be combined, and an empty filter result shows a friendly message with a "Clear filters" button.
- Notes: All of it, in that order. **Everything is derived from two `useState` values** (the chosen
  type and the chosen skill): the filtered list, the counts on the chips, the year groups, the cloud
  and the empty state. Nothing is copied into an effect, which is both simpler and what the React
  Compiler lint rule requires anyway.
  The two filters combine with AND, and **the empty state exists precisely because they can**: with a
  handful of moments, a type plus a skill often has no overlap, so it says that each filter probably
  has a match on its own and offers "Clear filters" (which also sits beside the dropdown whenever a
  filter is active).
  The **featured moment** leads the panel in its own wide layout, photo beside the story rather than
  above it, and is then left out of the list so it never appears twice. It respects the filters rather
  than being pinned, so a filtered view is honestly only what matched.
  The rest are **grouped by year**, with the year as a Caveat marker, which section 5 allows exactly
  there. `MomentCard` is reused untouched; the featured block is written out separately because it is
  a different layout, not a variant.
  The **skills cloud** is sized in three steps, not a continuous scale: with counts of one to three a
  smooth ramp reads as noise. Clicking a skill is the same as choosing it in the dropdown, and
  clicking the active one clears it, with `aria-pressed` on both.
  Summary tiles: moments, certificates, skills collected and the year span, all counted from the
  content rather than typed in.
  **`review`, not `done`:** types, lint, build, `check:content` and format all pass, but there is no
  browser here, so the filters have not been clicked. What to check: combine a type and a skill that
  do not overlap and confirm the empty state, that the live region announces the count, the two-column
  grid at 390px and 1440px, and the cloud in both themes.

**T-063: Room panel base and Football room**

- Shared room layout (hero, key stats, featured block, posts grid, "Other rooms"), posts from `posts/*.mdx` with tags, and a post reading view inside the panel.
- Football twist: a chalk pitch hero, a formation board with player dots and arrows, and a stats-app look. No real logos or players (D12).
- Notes: `RoomPanel.tsx` is now the shared layout and `components/rooms/FootballRoom.tsx` the first
  twist. **The twist is one slot resolved by room id**, not four layouts, and a room the code has no
  twist for simply gets the shared layout: that is what will let T-134 add a room in the studio
  without a broken page.
  **The reading view needed a post body, which did not exist**, so the posts collection gained
  `body` (paragraphs, required) and an optional `cover`, with a new `post-cover` upload target
  writing to `/public/images/posts`. Per D29 the body is a **field, not MDX**, so a post is written
  end to end in the studio; the three placeholder posts got three paragraphs each. **This is work
  T-135 was carrying**, so that ticket is now only the dynamic rooms-and-tags part.
  Choosing a post **replaces the panel body** rather than opening a second overlay, with "Back to
  {room}" at the top and bottom. It is local state, not a hash: a `#post-{slug}` deep link is worth
  having but belongs with T-134's tag browsing, and is noted there.
  The tag filter is per room and only appears when a room has more than one tag, so a room with two
  posts does not get a filter bar it has no use for. A post with no cover gets a chalk board rather
  than an empty frame.
  **The key stat sits in the hero** rather than in a `StatTile` below it, which is a small deviation
  from the ticket's "hero, key stats": one number shown twice on the same screen reads as a mistake.
  **Football twist:** positions and runs are **percentages from content**, drawn over an
  aspect-ratio box, so the board scales from 390px to a wide drawer with nothing hardcoded in the
  component. The runs are one SVG with `preserveAspectRatio="none"` (which stretches the geometry to
  the box, exactly what percentage coordinates want) plus `vectorEffect="non-scaling-stroke"` to keep
  the dashes an even weight; each run ends in a gold dot rather than an arrowhead, because an
  arrowhead would skew with the box. The board is `aria-hidden` and the runs are listed in words
  underneath, as section 13 requires of anything visual carrying information.
  **D12 held:** positions only, no clubs, crests or players, and the pitch is drawn from the chalk
  vocabulary. The "stats-app look" is three bars whose numbers are **content**, marked
  `TODO(content)`, with the card saying they were counted by hand rather than fetched, so nothing
  here claims to be live (section 11).
  **`review`, not `done`:** types, lint, build, `check:content` and format pass and the post data was
  verified through the studio API, but there is no browser here. What to check: the formation board at
  390px (it switches to a 3:4 pitch) and at 1440px, the runs in both themes, reading a post and coming
  back, and the tag filter.

**T-064: Chess, Puzzles and Design rooms**

- Chess: checkered corner, knight, rating badges (static for now, live in T-074), favourite games.
- Puzzles: sudoku-grid pattern, puzzle pieces, best solve times.
- Design: masonry gallery that opens the viewer in image mode.
- Notes: Three files in `components/rooms/`, slotted into T-063's twist map, so `RoomPanel` did not
  change beyond four lines of registration.
  **Chess:** the ratings are read from `content/platforms.ts`, the same place chapter 4 reads, so a
  rating is only ever written down once and T-074 makes both live together. The card says "static
  sample data" rather than showing a Live dot, exactly as chapter 4 does. The checkered corner is two
  45-degree gradients rather than 64 elements. Favourite games are content: openings and ideas, never
  a real player's game (D12).
  **Puzzles:** the sudoku grid is one background with two line weights, thin every 2rem and thick
  every 6rem, which is what makes it read as sudoku instead of graph paper. The times are
  `PersonalBest` content with no API behind them, and the room does not imply one.
  **Design:** the masonry is CSS columns, the one layout mode that packs by height without measuring,
  and the pieces keep their own aspect ratios. **The lightbox is the document viewer**, not a second
  one: CLAUDE.md's "where documents open from" table already routes this gallery to image mode with
  prev/next, so each piece is a `ViewerLink` to `#photo-design-{file}` and `lib/documents.ts` resolves
  it. One zoom-and-pan implementation for the whole site.
  **Six placeholder images were generated, not sourced** (`public/images/design/`), by a throwaway
  script writing PNGs with zlib: board-blue grids, rings, rules and bands. The same approach as the
  other placeholder binaries in T-013, and for the same reason: nothing here should look like real
  design work that is not the owner's.
  **`review`, not `done`:** types, lint, tests, build and format pass and the images serve, but there
  is no browser here. What to check: the masonry at 390px (one column) and 1440px (three), the
  checkered corner in dark mode, and that opening a design piece shows the viewer over the panel.

---

## Phase 7: Live stats

| ID    | Title                                  | Size | Depends on                | Status |
| ----- | -------------------------------------- | ---- | ------------------------- | ------ |
| T-070 | Stats API route, types and caching     | M    | T-013                     | done   |
| T-071 | Codeforces adapter                     | S    | T-070                     | done   |
| T-072 | LeetCode adapter                       | M    | T-070                     | done   |
| T-073 | GitHub adapter (contribution calendar) | M    | T-070                     | review |
| T-074 | lichess / chess.com adapter            | S    | T-070                     | done   |
| T-075 | Connect live data to the UI            | M    | T-044, T-064, T-071–T-074 | review |
| T-076 | “Who I am” tiles read the live numbers | S    | T-075                     | review |
| T-077 | Hand-entered stats, studio-editable    | M    | T-075, T-124              | review |
| T-078 | Daily cache and the two merge bugs     | S    | T-075                     | review |
| T-140 | Chapter 4 becomes problem solving      | L    | T-075                     | review |
| T-141 | Problem setting, and posts in chapter 4 | L   | T-124, T-135              | todo   |
| T-146 | Solved counts, from the submissions    | M    | T-140                     | review |
| T-142 | Overview and "see all" in every chapter | M   | T-141                     | todo   |

**Cadence, settled with the deployment decisions:** one fetch an hour, not one a visitor
(`revalidate: 3600` plus `stale-while-revalidate`, CLAUDE.md §11). A hundred visitors in an hour cost
the same as one, and each platform sees at most 24 requests a day. Nothing here is faked: the numbers
are either fetched or derived from the content, and a card that is serving the static fallback says so
instead of claiming to be live. **The real blocker is the handles** (CLAUDE.md §18), not the code.

**T-070: Stats API route**

- `app/api/stats/[platform]/route.ts`, using the `PlatformStats` type and the caching from CLAUDE.md §11, with the fallback chain (live → last cached with `ok: false` → static values in `platforms.ts`). It never returns an error to the page.
- Notes: The route is a thin shell; the chain lives in `lib/stats/index.ts`. **Caching is two
  layers:** each adapter fetches with `next: { revalidate: 3600 }` (the data cache) and the response
  carries `s-maxage=3600, stale-while-revalidate=86400` (the edge), so a hundred visitors in an hour
  cost one upstream call. **No route segment config**, because `cacheComponents` rejects both
  `dynamic` and `revalidate`, which is the same wall the studio routes hit.
  The "last good" cache is a module-level `Map`, so it is per server instance and is lost on a cold
  start. That is acceptable precisely because step 3 always exists: it is there so one platform being
  down for ten minutes does not drag a card back to October's numbers, not as a store.
  Always answers 200 with a usable body; an unknown platform is the only 404. Verified: `codeforces`
  and `lichess` both come back `ok: false` with the static numbers, `nope` is 404, and the
  cache-control header is set.

**T-071 – T-074: Adapters**

- One file per platform in `lib/stats/`, using the endpoints in CLAUDE.md §11. Each one has a test with a saved sample response.
- LeetCode is unofficial: wrap it defensively.
- GitHub needs `GITHUB_TOKEN`. Without it, the adapter falls back gracefully.
- Status is `blocked` until the owner provides their handles. Use placeholders meanwhile.
- Notes: Built against the placeholder handles, which turned out to be the useful case. Each adapter
  is split into `fetch…` and `normalize…`, and **`pnpm test` runs the normalizers against saved
  responses using Node's own test runner** — eleven tests, no test framework added to the
  dependencies. Node strips the types off the `.ts` files, which is why the adapters keep to relative
  imports.
  **A real bug came out of running it:** `yourhandle` is a *real* Codeforces account that has never
  entered a contest, so the API answered `status: "OK"` with an empty result, and the route served
  that as live — an empty card with a Live dot — while `maxRating` became `0` because an empty history
  was reduced from zero. Both are fixed: an unrated account now has **no** max rating rather than a
  zero one, and `lib/stats/usable.ts` decides for every platform whether a response carries anything
  worth showing, with "it answered but it is empty" counting as a failure. CLAUDE.md §11 records the
  rule.
  **lichess and chess.com share one file** (`chess.ts`): twenty lines each, same question, easier to
  keep consistent together. They return every speed in `ratings` as well as the rapid headline, so
  the Chess room can show badges without a second call. Two more fields joined `PlatformStats` for
  the same reason: `calendar` and `repos`, which the heatmap always needed and the original type
  never had.
  Codeforces reads the current rating from the **last contest** rather than `user.info`, which can lag
  a rollback, and derives each delta from the old and new ratings because the API gives both and
  neither is the change. LeetCode **sums the difficulties** instead of trusting its own `All` row, and
  throws on an empty response so "zero solved" and "the call broke" are never conflated.
  **T-073 is `review`:** the GitHub adapter is the one that cannot be exercised here, because there is
  no `GITHUB_TOKEN` in this environment. Its failure path is verified (it throws immediately and the
  static calendar is served); its success path is tested only against a saved response.
  **Still waiting on the owner's real handles** (CLAUDE.md §18). Until then every card is honestly
  marked as sample data, which is what made the bug above visible in the first place.

**T-075: Connect live data to the UI**

- Fetch only when `#cp` or a room panel is visible. Skeleton cards while loading. Show "Live" or "last updated …", and the relative time "updated Xh ago".
- Notes: **No skeleton cards (decision D30).** The chapter is server-rendered with the fallback
  numbers already in it, so a skeleton would have covered readable content, shifted the layout and
  said less than what it replaced. The loading state is the freshness line reading "Checking…", and
  the numbers swap in underneath. CLAUDE.md §8 point 6 was rewritten to match.
  **`PlatformStats` gained `source`** (`live` | `cached` | `static`), stamped only by the chain in
  `lib/stats/index.ts`; an adapter now returns `RawPlatformStats`, the same type without it. `ok`
  could not tell "the platform is down, here is the value we last saw" from "nothing has ever
  answered, this is a stand-in", and the card must not word those the same. `StatsFreshness`
  (`components/ui/StatsFreshness.tsx`) turns it into the four labels, and reads correctly on both the
  white card and the board-blue chess room because its quiet dot is `bg-current`.
  **Chapter 4 split in two:** the headings and chips stay a server component, and every number moved
  into `cp/LiveStats.tsx`, which is the only client half. The trigger is
  `useLiveStatsWhenNear("cp", …)` in `lib/useLiveStats.ts`, so a visitor who never scrolls that far
  costs no requests. `useLazySection`'s ref became generic to carry it.
  **The Chess room fetches on mount**, with no visibility check: the panel is dynamically imported
  and only mounts when somebody opens the room, so opening it *is* the signal. Each badge now shows
  its own freshness, and a live response's extra speeds (blitz, bullet, puzzles) appear as a row
  under the rapid headline — the adapters have returned them since T-074 and nothing displayed them.
  **Verified against real handles** (`tourist`, `thibault`) by pointing `platforms.ts` at them for
  one run and then reverting: both came back `source: "live"`, lichess with all four speeds. That run
  found the bug this ticket would have introduced: `tourist` has **310** rated contests and the
  contest table had no cap, so it now shows the last 8 and CLAUDE.md §6 says so. The table's "Solved"
  column went with it, because `user.rating` does not carry problems solved.
  `relativeTime` is covered by `scripts/freshness.test.mjs` (5 new tests, 16 in total).
- Status is `review` for two reasons, neither of them code: the 390px and 1440px light-and-dark pass
  needs eyes on a browser, and this environment has none, and the `cached` branch cannot be reached
  in dev — forcing an upstream failure means editing `platforms.ts`, which recompiles the module and
  empties the in-memory `lastGood` map, so it falls through to `static` instead.

**T-076: "Who I am" tiles read the live numbers**

- `content/stats.ts` derives chapter 1's "Problems solved" and "Contest rating" tiles from the
  **static fallbacks**, so once chapter 4 is live the same two numbers appear twice on one page with
  different values. The tiles should read what chapter 4 reads.
- Noticed while building T-075, which deliberately left chapter 1 alone: one ticket at a time.
- Notes: Each `HeadlineStat` can now carry `live: { platform, read }`, so the rule about where a
  tile's number comes from stays in `content/stats.ts` next to the derivation, and the component
  stays generic. The two content-derived tiles, projects and awards, are untouched: they are counted
  from the collections at build time and are exactly as current as the site.
  **The fetch became a shared store.** Two sections asking separately would have asked each platform
  twice and could have disagreed, which is the bug this ticket exists to close, so
  `lib/useLiveStats.ts` now keeps the answers in a module-level store read through
  `useSyncExternalStore`, with in-flight requests shared. A platform is asked at most once per page
  load, and a component that mounts later — a room panel opened a second time — renders the answers
  immediately instead of flashing a check it does not need.
  **Why a store rather than state:** the React Compiler lint rule
  (`react-hooks/set-state-in-effect`) rejected the obvious version, and it was right. A cache shared
  by three components is an external system, and saying so removed the "have we asked yet" flag
  entirely: the request is fired straight from `onVisible`, and `pending` in the store is what
  "Checking…" reads.
  **The tiles carry no freshness marker**, unlike the stats cards. A summary tile claims nothing
  about its own age, and four dots with four timestamps would bury the four numbers they describe;
  chapter 4 and the chess room are where a figure shows its provenance (CLAUDE.md §11), and the
  tiles agree with them as soon as the response lands. CLAUDE.md §8 point 6 now lists `#about` as a
  trigger and records the one-fetch-per-page-load rule.
- Status `review` for the same reason as T-075: the 390px and 1440px light-and-dark pass needs a
  browser, and this environment has none. The prerendered HTML was checked instead — all four tiles
  are in it with their fallback numbers, so chapter 1 still reads correctly with no JavaScript.

---

**T-140: Chapter 4 becomes "Problem solving and competitive programming"**

- The owner's list, 2026-10-28, after seeing the real data in the browser.
- Notes: **The chapter is renamed** and the nav with it. **The contest table now merges both
  judges:** every history row carries the platform that ran it, a `url` for the contest itself and,
  where the platform publishes one, the problems solved. So the table gained a **Solved** column and
  every contest name is a link. Codeforces does not report problems solved per contest, so its rows
  show a dash rather than a zero; **LeetCode does**, which is why the adapter grew
  `userContestRankingHistory`. The owner has **not entered a LeetCode contest yet** (the API returns
  no rows and a null ranking), so that half of the table is empty today and fills itself the first
  time they compete, with no further work.
  **GitHub moved to the projects chapter.** A contribution graph counts everything — this portfolio,
  an experiment, a README fix — which makes it a picture of *building*, not of *solving*. What
  replaced it in chapter 4 is the **Problem-Solving repository** card, which is where the solutions
  actually are.
  **The profile links are links you can see**: a row of bordered pills with an icon each
  (Codeforces, LeetCode, CSES), instead of a line of small muted text.
  **The contact chapter stopped saying everything twice.** The same four links were listed on the
  left with copy buttons *and* on the right as large rows. The left list is now the one list, with
  an icon per link, and the right half holds only what the left cannot do: write the mail.
  **Real icons.** `lucide-react` v1 has no brand marks, so GitHub and LinkedIn had been a code glyph
  and a briefcase; `components/icons/brand.tsx` now draws both, plus the **football and the knight**
  CLAUDE.md §3 always planned, replacing a goalpost and a royal crown in the football and chess
  rooms.
- Status `review`: the owner asked for all of it in the browser and should see it there.

**T-141: Problem setting, and the posts that belong in chapter 4**

- The owner wants, inside problem solving: **a section about problem setting** — the problems and
  contests they prepared — which they can add titles and posts to from the studio; and **the posts
  related to problem solving**, a few of them in the chapter with the full list a click away.
- This is the same shape as T-135 (a post gains a body so it can be read in place) and T-134 (the
  rooms, which are the post tags, become data). The cleanest route is to let a post belong to a
  **chapter** as well as a room, so "show me the problem-solving posts" is a filter rather than a
  second kind of post. Problem setting is then a collection of its own — title, event, role, link,
  a paragraph — because a prepared contest is not a post.
- Blocked on the studio work it depends on, not on a decision.

**T-077: Hand-entered stats, studio-editable (D32)**

- CSES has no public API, so its solved count is a **number the owner types**, not a fetch. The
  owner asked for it to be editable in the studio, with a link to the profile beside it.
- Needs a studio-editable home for "a stat with no API": a collection or a profile field holding
  `{ label, value, note, url }`, added to `lib/studio/schema.ts` so the form renders it, and a card
  in chapter 4 that shows it **marked as hand-entered**, never with a live dot. `StatsFreshness`
  already has the vocabulary for this; it needs a fourth state, or the card simply says who typed it
  and when.
- The same mechanism then covers any other platform without an API, and AtCoder or CodeChef if the
  owner has them and does not want another adapter.
- Notes (built): a **`stats` collection** (`content/data/stats.json`, `content/stats.ts`), so a row
  can be added and removed without a commit — section 19's test for every list on the site.
  Three decisions worth knowing for the next ticket.
  **The value is text, not a number**: "Top 5%" is as valid a hand-entered figure as "612", and a
  text field also rules out borrowing the count-up animation, which belongs to fetched figures.
  **An empty value renders no card at all**, which is how this shipped without inventing a CSES
  count: the card appears by itself the day the owner types one.
  And **a platform appears once** — card if it has a figure, profile pill if all it has is a link —
  so T-140's "same link twice" cannot come back.
  The card says **"entered by hand" in the exact slot a fetched card uses for its freshness line**:
  same place, opposite claim, so it can never read as live. `otherProfiles` is gone from
  `content/platforms.ts`, which now holds only handles that drive a fetch.
  Not done here, deliberately: **no icon picker**. Every hand-entered stat uses one generic mark;
  choosing icons per row is T-138's job, with the rest of the links.
  Verified both states on the production build (empty → pill only, one CSES link; filled → card with
  the figure and "checked October 2026", still one CSES link).

**T-078: Daily cache, and the two merge bugs the owner found**

- Notes: **The stats cache is a day, not an hour**, at the owner's request (`lib/stats/cache.ts`:
  `STATS_REVALIDATE` 86,400s, `STATS_STALE` a week). A rating or a solved count moves a few times a
  month, so hourly spent 24 requests a day per platform for nothing; it is now five requests a day in
  total however busy the site is. The constant lives in its own import-free file so the five adapters
  share it and `pnpm test` can still load them directly, which is also why they import it as
  `./cache.ts` with the extension — Node's ESM resolver does not guess extensions, so `tsconfig.json`
  gained `allowImportingTsExtensions`.
- **Bug: every panel's close button was dead.** T-100's `inert` change selected `header, main,
  footer` across the whole document and only skipped landmarks that *contained* the dialog, but
  `Drawer` and `DocumentViewer` each have their **own** `<header>` and `<footer>`, so the dialog's
  header went inert with the page and the X, Download and prev/next stopped responding. It now skips
  landmarks in both directions. Esc and the backdrop still worked, which is why it survived review.
- **Bug: `cn()` was deleting half the `text-*` classes it merged.** tailwind-merge only knows
  Tailwind's own names, so `text-ui` (a size) and `text-on-gold` (a colour) landed in one group and
  the last one won. Every gold button therefore lost its dark text and inherited the surrounding
  colour — white on the board bands, which is 1.6:1 on gold, exactly what the owner reported — and
  every chalk note lost its 22px and rendered at body size. `lib/cn.ts` now extends tailwind-merge
  with this project's type scale and palette, and CLAUDE.md §5 records that a new `@theme` name has
  to be added there in the same change. Verified both ways: the gold button keeps `text-on-gold` and
  `text-ui`, and a real override still overrides.
- Status `review`: both fixes are the owner's to confirm in the browser, since both were found there.

## Phase 8: Contact (no form)

**Decision D26: there is no message form.** The owner does not want messages arriving through the
portfolio. The chapter offers the email address and the profile links instead, each copyable, plus a
`mailto:` button and the CV card. T-080 and T-081 are **cancelled** rather than deleted, so the
reason stays on the record.

| ID    | Title                                | Size | Depends on | Status    |
| ----- | ------------------------------------ | ---- | ---------- | --------- |
| T-080 | ~~Contact API route and email~~      | M    | T-048      | cancelled |
| T-081 | ~~Spam protection and form states~~  | S    | T-080      | cancelled |
| T-082 | Contact chapter without a form       | S    | T-048      | done      |

**T-080: ~~Contact API route and email~~ (cancelled, D26)**

- Was: `app/api/contact/route.ts` sending the message through Resend or Formspree.
- Notes: Cancelled by D26. There is no form to post, so there is no route, no email key, no
  deliverability to manage and no one else's messages to hold. Resend stays the chosen service for
  whenever something does need to send (D28), which today is nothing. The empty
  `app/api/contact/` folder goes with T-082.

**T-081: ~~Spam protection and form states~~ (cancelled, D26)**

- Was: a honeypot, rate limiting, and the sending/sent/error states.
- Notes: Cancelled with T-080. All of it existed to defend a public form; without one there is
  nothing to defend. A `mailto:` link exposes the address to scrapers, which is the trade accepted
  in D26: the owner wants mail in a real inbox, and the address is on the CV anyway.

**T-082: Contact chapter without a form**

- Remove `components/ui/ContactForm.tsx` and the empty `app/api/contact/` folder.
- Rebuild the right-hand half of the split card per CLAUDE.md §6 chapter 8: a gold "Email me" button
  opening a `mailto:` with the subject pre-filled, the GitHub, Codeforces and LinkedIn links as large
  tappable rows, and a chalk note. The left half keeps the availability line, the copy buttons and the
  CV preview card unchanged.
- Keep every link from `profile.socials`, so adding one is still a content change (the owner asked
  for the GitHub, Codeforces and other links to stay).
- Acceptance: no `<form>` and no `/api/contact` anywhere in the project; the chapter is usable by
  keyboard; "Email me" works on a phone and on a desktop with no mail client configured (the address
  is also visible and copyable, so the tap is a convenience and never the only route).
- Notes: `ContactForm.tsx` and the empty `app/api/contact/` folder are deleted, and a grep for
  `<form`, `api/contact` and `ContactForm` across `app`, `components` and `lib` comes back empty.
  The right half is now a gold "Email me" button whose `mailto:` has the subject pre-filled, the
  GitHub, Codeforces and LinkedIn links as large tappable rows, and a chalk note. The subject is
  built from `profile.socials`, so the address is still written down in exactly one place.
  The left half is untouched: availability, every link with its copy button, and the CV card. The
  address stays visible as text, which is what makes the `mailto:` a convenience rather than the only
  route for anyone whose machine has no mail client. Verified in the served HTML: "Email me" is
  present and "Send message" is gone.

> **Milestone M3: Feature complete.** Owner review.

---

## Phase 9: Motion polish

| ID    | Title                           | Size | Depends on          | Status |
| ----- | ------------------------------- | ---- | ------------------- | ------ |
| T-090 | Section reveals and card hovers | S    | phase 4             | review |
| T-091 | Hero sequence fine-tuning       | S    | T-040               | review |
| T-092 | Reduced-motion audit            | S    | T-090, T-091, T-049 | review |
| T-093 | A theme per chapter             | L    | T-090               | review |
| T-094 | The arrival moment              | M    | T-093               | review |

**T-090:** a consistent reveal (16px, 0.5s, once) everywhere, plus card hover (3px lift, gold border, chalk arrow). Remove any one-off animation variants.

- Notes: There was **no section reveal at all** before this; only the hero animated. It is now
  `.reveal` in `globals.css`, applied by `LazySection` to all eight chapters, animating the same
  `rise` keyframes the hero uses, so 16px is written down once.
  **Scroll-linked rather than 0.5s-once (D31).** Firing once needs an `IntersectionObserver`, which
  means a client component putting `opacity: 0` on eight chapters of real content — the thing §9
  forbids outright, while "once" is only how it described the timing. A view timeline needs no
  JavaScript, cannot stick part-way because progress is a pure function of scroll position, and is
  skipped entirely by a browser without `animation-timeline` (`@supports`), which leaves the
  chapters at rest. It also has no duration, hence the `animation-duration: auto` longhand: the
  `animation` shorthand would reset it. The cost is that scrolling back down replays the entrance.
  **The card hover was hand-copied in four places** — `Card`, `MomentCard`, the training-ground room
  cards and the room panel's post cards — three of which cannot use `<Card>` because its surface and
  border tokens vanish on the board band. All four now use `.card-lift`, which also carries the
  reduced-motion `transform: none` the copies could not express.
  **`ChalkDart`** is the chalk arrow §9 asks for beside "Case study →" and "Enter room →". It is a new
  shape rather than `ChalkArrow`, which is a Framer Motion client component: a flourish on every card
  must not pull an animation library into the page bundle. Its width is always reserved, so appearing
  on hover shifts nothing. CLAUDE.md §9, the decision table and the log were updated.

**T-091:** the hero sequence is 1.2s or less and feels smooth.

- Notes: It was **1.3s**, over budget. The T-040 note claimed 1.1s, which was true when it was
  written; elements were added afterwards and each delay was nudged on its own, so nobody added up
  the total. The ladder is now even 100ms steps, 0.1s to 0.7s, and every step is `rise` at 0.5s, so
  the sequence ends at exactly 1.2s. Even steps are also what makes it read as one movement rather
  than seven. Recorded in the component's own comment, including the rule that adding a step means
  recutting the ladder rather than extending it.

**T-092:** with reduced motion turned on, nothing moves except opacity hovers, and every final state is visible.

- Notes: Three real gaps, all of the same kind: **collapsing a duration is not removing a movement.**
  The global block shortened every animation and transition to 0.01ms, which stops a slide being
  seen but still leaves the element where the movement ended.
  1. **The delays were never reset**, so the hero still played out over 1.2s with reduced motion on:
     no movement, but each piece appearing at its own delay, which is still a sequence.
     `animation-delay` and `transition-delay` are now `0s !important` in the same block.
  2. **The card lift** still ended 3px higher. `.card-lift:hover` gets `transform: none` under the
     reduce query (T-090).
  3. **The polaroid** still straightened and scaled to 110%, and the five CTA arrows still slid
     right. Those transforms are now `motion-safe:`, the pattern the rest of the codebase already
     used.
  Verified in the built CSS rather than by eye: the reduce block carries all five resets, and
  `.reveal` sits inside `prefers-reduced-motion: no-preference`, so a reduced-motion visitor gets no
  reveal at all rather than a collapsed one. Everything else was already gated — the drawer
  entrances, the skeleton shimmer, the spinners and the live dot's pulse are all `motion-safe:`, and
  `ChapterConnector` asks Framer for `useReducedMotion` and renders its finished state.
  **Deliberately left moving:** the document viewer's pinch, double-tap and drag transforms. That is
  direct manipulation following a finger, not decoration; its 200ms easing collapses so the image
  tracks the gesture exactly.
- All three are `review` for the same reason as T-075: the 390px and 1440px light-and-dark pass, and
  "nothing moves" with the OS setting on, need a browser this environment does not have.

**T-142: Overview and "see all" in every chapter**

- The owner: *"apply it for all the things in their chapter to have overview and ability to go to
  the full details and all things."*
- Three chapters already work this way — projects open a case study, moments open the full list,
  the rooms open a panel — so this is about the ones that do not: **problem solving** (the posts and
  the problem-setting list, T-141), the **journey** (no way to see the full history, or the detail
  behind an entry), and the **toolkit** (no "what I actually did with this"). Each needs the same
  two pieces: a short overview in the chapter, and a panel with everything.
- The pattern is already built: `Drawer` plus a hash (D2), a "See all →" in the `SectionHeader`, and
  `PanelLink` to prefetch the chunk. This ticket is applying it consistently, not inventing it.
- Worth deciding per chapter whether "everything" is a panel or simply more rows: the journey may
  only need the entries it already hides, and a panel for four toolkit cards would be ceremony.

**T-093: A theme per chapter**

- The owner's words: *"rather than icons try to add for the whole portfolio in each part a special
  theme for it — something in the background, representative illustration and like that."*
- So each chapter gets a **quiet background motif** of its own, in the chalk vocabulary already
  built: a pitch and a ball for the football room, a board corner for chess, a grid for puzzles, a
  rating curve for problem solving, a route for the journey, a trophy shelf for the moments. Chalk
  strokes on the board bands, `--line` on the page background (§7), at most 3–4 elements per
  viewport, `aria-hidden`, and **behind the content, never competing with it**: this chapter's
  decoration must never cost legibility or a layout shift.
- It replaces nothing: the icons stay on the cards, because a card still needs a label you can scan.
- Each motif is a server-rendered SVG like `PitchLines` and `ChalkDart`, so a theme costs no client
  JavaScript. The one judgement call is restraint; see §7's "remove some if a section feels busy".

**T-094: The arrival moment**

- The owner's suggestion: *"when moving to a specific chapter an animation related to the chapter
  will appear for like a short time then disappears."*
- The `ChapterConnector` already does exactly this between chapters, as a scroll-linked road. This
  is its sibling: when a chapter **arrives**, its own motif plays once, briefly, and settles. The
  honest way to build it is the way T-090 settled: **CSS, scroll-driven**, so nothing is held at
  `opacity: 0` by JavaScript and a browser without view timelines simply shows the finished state.
- It must respect `prefers-reduced-motion` by not running at all (T-092's rule: a collapsed duration
  is not a removed movement), and it must not fire on a deep link into the middle of the page, where
  the visitor asked for the content, not a performance.
- Depends on T-093, because there is nothing to animate until each chapter has a motif.
- Notes: **Built together, and both in CSS.** `components/chalk/ChapterMotif.tsx` holds one drawing
  per chapter in the chalk vocabulary: the centre circle for kick-off, a formation for the squad, the
  corner arc for set pieces, **brackets and a rising rating line for problem solving**, the route for
  the journey, a trophy for the moments, **the ball, the knight and the puzzle piece for "Off the
  pitch"**, and a whistle for the final one. `LazySection` takes it as a prop so the SVG stays
  server-rendered rather than joining the client bundle, and the section is `relative isolate
  overflow-hidden` so the motif is clipped to its own chapter and sits behind the content.
  **The arrival is the drawing itself.** Every stroke carries `pathLength="1"`, which normalises its
  length, so one rule animates `stroke-dashoffset` 1 to 0 for any shape, on the chapter's own view
  timeline: it draws in as the chapter arrives, reaches full strength, then settles to a quiet
  resting opacity. No JavaScript, nothing stuck at `opacity: 0`, skipped entirely under reduced
  motion and in browsers without view timelines, where the motif is simply there, finished (D31's
  reasoning). A **dashed** shape fades instead of drawing, because the draw works by owning
  `stroke-dasharray` and the dashes already use it.


---

## Phase 10: Accessibility, performance and SEO

| ID    | Title                         | Size | Depends on | Status |
| ----- | ----------------------------- | ---- | ---------- | ------ |
| T-100 | Accessibility audit and fixes | M    | M3         | review |
| T-101 | Performance audit and fixes   | M    | M3         | blocked |
| T-102 | Metadata, OG image, favicon   | S    | T-040      | review |
| T-103 | JSON-LD, sitemap, robots      | S    | T-102      | done   |
| T-104 | 404 page and error boundaries | S    | T-020      | review   |
| T-105 | Studio accessibility pass     | S    | T-100      | review   |

**T-100:** keyboard-only pass through the whole page, panels and viewer. Screen reader pass. Contrast check in both themes (WCAG AA). Fix every issue found.

- Notes: Contrast was **measured, not eyeballed**: every token pair the site actually uses, both
  themes, against 4.5:1 for text and 3:1 for borders, icons and state. Six real findings, five
  fixed here and one ticketed as T-105.
  1. **The focus ring was invisible in light mode.** Gold on `--page` is 1.44:1 and on a card
     1.54:1, against a 3:1 requirement, on the one indicator a keyboard user cannot do without. It
     now has a `--navy` halo outside the gold: the halo carries the contrast on light backgrounds
     (14.4:1) and the gold carries it in dark mode and on the board bands (8.0:1, 5.3:1), so the
     indicator clears 3:1 against every background in both themes, and the two layers are 9:1
     against each other so it reads as one ring.
  2. **The light-theme green and red failed as text.** `#1F9D6B` measured 3.23:1 on the page and
     `#D64545` 4.11:1, and the Δ rating column is text, not decoration. Same hue and saturation,
     lower lightness: `#177650` and `#C52B2B`, which are 5.26:1 and 5.24:1 on the page and still
     over 4.5 on `--tint`. As ring and dot fills they only ever needed 3:1, so nothing there
     regressed. CLAUDE.md §5's table is updated.
  3. **`hover:text-gold` on light backgrounds**, in eighteen places: hovering a link turned it from
     readable ink into 1.44:1 gold. §13 already said gold is never text on white, so this was a rule
     the code had quietly broken everywhere. Text links now use `hover:underline`, which also stops
     the state depending on colour alone (1.4.1); icon-only buttons keep the gold border and drop the
     colour change; the board bands keep gold text, which measures 5.26:1.
  4. **There was no skip link** (2.4.1). A keyboard visitor had to tab through eight chapter links,
     the theme toggle and two CV controls to reach the page. Added as the first focusable element in
     the nav, a gold pill when focused, pointing at `<main id="main" tabIndex={-1}>`.
  5. **The page behind a dialog was still in the accessibility tree**, which is the gap T-050's notes
     left for this ticket. `useDialog` now sets `inert` on every landmark that does not contain the
     dialog, cleared only when the last dialog closes and always *before* the focus return, since
     `focus()` inside an inert subtree does nothing.
  6. **The nav menu had its own copy of the dialog logic** from T-022, so it missed the stack and
     would have missed `inert` too. It now calls `useDialog`, which deleted about forty-five lines
     and one class of future divergence. Its panel takes `tabIndex={-1}` so the dialog is announced
     before its first link, and the manual focus-return to the hamburger is gone: the hook already
     returns focus to whatever opened it.
  Checked and found **already correct**: landmarks and heading order (h1 once in the hero, h2 per
  chapter from `SectionHeader`, h3 per card, h4 for post titles), `aria-modal` on all three dialogs,
  `aria-pressed` on every filter chip, `aria-label` on every icon-only button, charts `aria-hidden`
  with a text caption carrying the same numbers, the contest table's caption and `scope="col"`,
  `alt` on every image with `alt=""` plus `sr-only` text on the decorative polaroid, and the dialog
  backdrops being `aria-hidden` with a real Close button rather than clickable divs.
- Status `review`, and this one genuinely needs the owner: a **screen reader pass** (NVDA or
  VoiceOver) and a keyboard walk at 390px and 1440px cannot be done from here. Everything above is
  either arithmetic or markup, both of which were verified; "it reads well in a screen reader" is
  not. The darker green and red are also worth a look in both themes, since they change the Δ rating
  column and the LeetCode ring.

**T-105: Studio accessibility pass**

- The studio was deliberately out of T-100's scope ("the whole page, panels and viewer"), and it has
  the same two faults: five `hover:text-gold` controls that vanish on hover in light mode, and
  `hover:text-danger` on the remove buttons, which is now darker but still worth measuring in place.
- Also the one 1.4.11 case T-100 chose not to change: `--line` is 1.24:1 against `--page` and 1.33:1
  against `--surface`, which is fine for a card's edge but thin for a **text input's border**, where
  the border is what identifies the control. The studio is the only place with real form inputs, so
  the fix belongs there: a stronger border on inputs rather than a new global token value.
- Owner-only and `noindex`, so it is a lower priority than the public page, but it is the one page
  the owner uses every week.
**T-101:** Lighthouse mobile performance 90 or higher, LCP under 2.5s, CLS under 0.05, initial JS about 120 KB gzipped or less. Check bundle splitting with `@next/bundle-analyzer`. Convert images to AVIF/WebP.

- Status `blocked`, and only half of it: the **measurable** half has been done repeatedly and is
  recorded in CLAUDE.md section 14. Initial JavaScript is **207.8 KB gz**, of which about 170 KB is
  React and the App Router — the framework's floor — so the ticket's "about 120 KB" target was never
  reachable with this stack and section 14 now states the budget as the floor plus at most 40 KB of
  our own, which is met. T-148 took 49 KB out of it by making the chalk shapes server components,
  and every change since has been measured before and after.
- What is actually blocked is the rest: **Lighthouse, LCP and CLS cannot be measured from here.**
  They need a browser profiling the deployed site, which is T-114. Running Lighthouse against
  `pnpm dev` would measure the dev server's unminified bundles and unoptimised images, and report a
  number that has nothing to do with what a visitor gets.
- Images: the photo is already served as AVIF/WebP by `next/image`. The remaining sources are
  placeholders (`ASSETS.md`), so converting them now would be converting files that are about to be
  replaced.
- **Unblock after T-114 deploys**: run Lighthouse mobile against the Vercel URL, then fix whatever it
  names.

**T-102:** the title "Your Name · Software Developer & Competitive Programmer", a description, a 1200×630 OG image (the hero on board blue), and a favicon from the YN monogram.

- Notes: **every absolute URL now comes from `lib/siteUrl.ts`**, which is section 14's rule made
  into one module: configured `NEXT_PUBLIC_SITE_URL`, then Vercel's own
  `VERCEL_PROJECT_PRODUCTION_URL` (**not** `VERCEL_URL`, which is the single immutable deployment and
  makes a terrible canonical), then localhost. `metadataBase` is set from it, so every other field
  stays a relative path and resolves correctly on localhost, on a preview and in production without
  three code paths. T-103 reads the same module for the JSON-LD and the sitemap.
- **The OG card and the favicon are generated routes**, `app/opengraph-image.tsx` and
  `app/icon.tsx`, built from `content/data/profile.json` — so renaming yourself in the studio
  renames the share card too. A committed PNG would have gone stale silently in the one place
  nobody looks. `openGraph.images` is deliberately **not** set in the metadata export: the route
  registers itself and naming it twice emits the tag twice.
- **`lib/ogColors.ts` is a documented exception to section 5's no-hex rule**, and the only one.
  Satori renders these images with no stylesheet, so `var(--board)` resolves to nothing; keeping the
  five values in one file means one copy to keep in step with section 5's table rather than two.
  **No custom font is loaded**, on purpose: Satori cannot read `next/font`'s output, so Sora would
  mean fetching a font over the network during the build, i.e. a build that can fail for a reason
  unrelated to the code, to set the typeface on an image most visitors never look at deliberately.
- **The stock `app/favicon.ico` is deleted.** It was 15 KB of Next.js logo sitting in a browser tab
  claiming the site was a framework demo, and a `favicon.ico` outranks a generated `icon`.
- **Fixed a one-word drift from the rulebook**: `content/profile.ts` carried
  "Software **Engineer** & Competitive Programmer" under a comment saying it was fixed by CLAUDE.md
  section 12, which says **Developer**. Section 15 makes the rulebook win, and the title is in the
  browser tab, the share card and the `<h1>`. If Engineer is the wanted word, section 12 has to
  change with it.
**T-103:** a `Person` JSON-LD schema with `sameAs` links, plus `sitemap.xml` and `robots.txt`.
**T-104:** a themed 404 page ("Offside! This page doesn't exist.", with a button back to the home page), and error boundaries around each lazy section and panel, so one failure doesn't break the page.

---

## Phase 11: Real content and launch

| ID    | Title                               | Size | Depends on                     | Status  |
| ----- | ----------------------------------- | ---- | ------------------------------ | ------- |
| T-110 | Replace placeholder profile content | M    | owner content                  | review |
| T-111 | Real projects and case studies      | L    | owner content                  | in-progress |
| T-112 | Real moments, certificates and CV   | M    | owner content                  | in-progress |
| T-113 | Real hobby posts and stats handles  | M    | owner content                  | in-progress |
| T-115 | Vercel project and address          | S    | —                              | dropped  |
| T-114 | Deploy to Vercel and final checks   | M    | T-110 – T-113, T-115, phase 10 | todo    |

**Landed 2026-10-28, the owner's real identity and handles:**

- **Profile** (T-110, part): name "Mohammed Shareef", initials MS, the real email, the GitHub,
  LinkedIn and Codeforces links. **Still placeholder:** the photo, the CV PDF and the two `about`
  paragraphs, which only the owner can supply.
- **Handles** (T-113, part): Codeforces `mohammad_shareef`, LeetCode `moshareef`, GitHub
  `MMohammedShareeff`, chess.com `MmoshareefM`, CSES `355003`. Each one was called before being
  written down, and **three of the four are live**: Codeforces 1369 with a peak of 1606 and 90 rated
  contests, LeetCode 10 solved, chess.com rapid 415 and blitz 347. GitHub needs `GITHUB_TOKEN`, so
  it serves the real repository count (14) and says it is not live, which is the designed
  degradation. **Still placeholder:** the hobby posts and `favouriteTopics`.
- **The fallbacks are real now.** `content/platforms.ts` holds the numbers each platform returned on
  2026-10-28, including the eight most recent real contests, so the offline value is a true
  last-known one rather than something invented (§11).
- **The generated contribution calendar is gone.** A year of plausible-looking squares was being
  drawn as the GitHub fallback, which is exactly the invented figure §11 forbids. The heatmap now
  renders only when GitHub has answered with a real calendar; until the token exists the card shows
  the repository count.
- **Two chess.com bugs the live call found**, neither reachable with a placeholder handle: the API
  rejects a mixed-case username and answers with the lowercase URL it wanted, and **without a
  `User-Agent` Cloudflare returns an HTML interstitial with a 200**, so `response.ok` was true and
  parsing threw. Both fixed in `lib/stats/chess.ts`.
- **The address is `mohammedshareef.vercel.app`** (T-115), recorded in CLAUDE.md §20. The Vercel
  project itself still has to be created, which only the owner can do, hence `review`.

**T-110 – T-113:** the owner supplies the content. **Since phase 12, the owner can enter it themselves at `/studio`** (`pnpm dev`, then http://localhost:3000/studio), which also uploads the photos, certificates and CV; these tickets are then down to optimizing images, making a thumbnail for every document, writing the MDX case study bodies, and removing every `// TODO(content)` in that area. Before starting, ask the owner for the list in the "Content checklist" below. Still `blocked`, because the content itself has not arrived.
**T-115: Vercel project and address.** There is no custom domain (D24), so this is the whole of the
"domain setup" work: import the repository into Vercel, **choose the project name carefully because it
is the address** (`{name}.vercel.app`, shortlist in CLAUDE.md §20), set `NEXT_PUBLIC_SITE_URL` to that
URL, and redeploy so the metadata, Open Graph, JSON-LD and sitemap all agree with it. Renaming later
breaks every link already shared, so do it before sharing the URL. Acceptance: the live URL reads like
a person's name, `NEXT_PUBLIC_SITE_URL` matches it exactly, and no `localhost` or preview URL appears
in the page source. A custom domain, if ever wanted, is the checklist at the end of CLAUDE.md §20 and
changes only this variable.

**T-114:** deploy to Vercel, set the environment variables, delete the `/dev/ui` playground, and run a final Lighthouse and accessibility pass on production. Check that `/studio` and `/api/studio/*` answer 404 on the deployed site, which they should by construction until phase 13 puts them behind sign-in (CLAUDE.md section 19, point 5), and that `robots.txt` disallows them. Then do a full click-through: every nav link, panel, certificate, CV view and download, live stat, and every contact link and copy button (there is no form, D26).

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
- [ ] A **Vercel** account (sign in with GitHub) and the project name that becomes the address (T-115)
- [ ] A **Neon** account for phase 13, plus **Vercel Blob** in the same project and a **Google OAuth
      client** for the studio sign-in. None of these are needed before phase 13.
- [ ] The Google account that will sign in to the studio, and the address to put in `ADMIN_EMAIL`
- [ ] No registrar, no DNS and no email service needed: there is no custom domain (D24) and no
      contact form (D26)

---

## Phase 12: Content studio (`/studio`), local

The owner adds a certificate, a post, a project or a timeline entry through a form instead of editing
code (CLAUDE.md section 19 and D23). Development only: the page and both API routes answer 404 when
`NODE_ENV` is not `development`.

| ID    | Title                                  | Size | Depends on   | Status |
| ----- | -------------------------------------- | ---- | ------------ | ------ |
| T-120 | Editable content moves to JSON         | M    | T-013        | done   |
| T-121 | Studio schema, validation, file paths  | M    | T-120        | done   |
| T-122 | Studio API: collections and uploads    | M    | T-121        | done   |
| T-123 | Studio shell and collection list       | M    | T-122, T-020 | done   |
| T-124 | Record form and all field kinds        | L    | T-123        | review |
| T-125 | Save, export, reorder, delete, commit  | M    | T-124        | done   |
| T-126 | Studio section in the README           | S    | T-125        | done   |

**T-120: Editable content moves to JSON**

- Move the data out of `content/moments.ts`, `projects.ts`, `posts.ts`, `journey.ts`, `skills.ts` and
  `profile.ts` into `content/data/*.json`. Each `.ts` file keeps its type and re-exports the JSON, so
  no component changes and nothing is retyped by hand.
- The fixed texts from CLAUDE.md section 12 (the title and `momentsSubtitle`) stay in code.
- Acceptance: the rendered page is byte-for-byte what it was before the move, and `pnpm typecheck`
  still catches a wrong shape in the JSON.
- Notes: The JSON was **generated from the modules themselves**, by importing them in Node (which
  strips the types) and writing out what they exported, so the data cannot have drifted in the move.
  Each module now reads its JSON and keeps its type. **The second half of the acceptance criterion
  could not be met as written:** a JSON import is typed structurally, so `type: "Award"` arrives as
  `string` and a union can never be inferred from it; annotating the import therefore fails even for
  valid data, and the usual answer, a cast, silences everything. The guard moved to runtime instead:
  `pnpm check:content` (`scripts/check-content.mjs`) validates every data file against the studio
  schema and runs as part of `pnpm build`, so a bad `type`, a missing required field, a duplicate id
  or an unknown key fails the build with the field name. Two values were deliberately **left out of
  the JSON**: the job title, fixed by CLAUDE.md section 12, and the photo's alt text, which section
  13 requires to be "Portrait of {name}" and which is now derived from the name rather than typed.

**T-121: Studio schema, validation, file paths**

- `lib/studio/schema.ts`: every collection and field (kind, label, help, required, options), typed so
  a field the form cannot render is a type error.
- `lib/studio/validate.ts`: validates a whole collection against the schema and returns field-level
  messages. The form and the API both use it, so they can never disagree.
- `lib/studio/files.ts`: resolves a data file or an upload target to an absolute path **inside** the
  allowed roots, and refuses anything that escapes them.
- Notes: `schema.ts` describes six collections; `validate.ts` checks a collection against it and
  returns `{ path, message }` per problem, including id uniqueness and unknown keys, because an
  unknown key means the JSON and the schema have drifted and something is silently not being shown.
  Both files are **plain TypeScript with no runtime imports and no path aliases**, so Node can run
  them directly from the check script, which is what lets the form, the API and the build share one
  schema instead of three copies. `files.ts` resolves every path and then checks the result is still
  inside its root. **Turbopack's file trace made this concrete:** `path.join(projectRoot,
  collection.file)` was enough for the build to warn that the whole project, including all of
  /public, would be traced into the server output; the data path is now built from literal segments
  plus the collection name, and the schema's `file` is checked against it.

**T-122: Studio API: collections and uploads**

- `GET`/`PUT /api/studio/collection/[name]` reads and rewrites one JSON file (two-space indent,
  trailing newline). `POST /api/studio/upload` writes one file into its `/public` folder and returns
  the public path. Both 404 outside development.
- Acceptance: a `PUT` with a missing required field is refused with the field name and changes nothing
  on disk; an upload of an unsupported type or over 12 MB is refused.
- Notes: Verified against the dev server with curl, all of it: a missing title is refused 422 with
  `0.title: Title is required.`; a bad select value, a malformed date and a duplicate id come back as
  three separate messages; the file on disk is byte-identical after every refusal; and a `PUT` of
  exactly what `GET` returned rewrites the file byte-for-byte. Uploads: a messy name becomes
  `my-test-photo.png`, a PDF to `certificate` answers `kind: "pdf"` so the form can fill in the
  sibling field, `.txt` is refused 415, an unknown target 400, and 12.4 MB is refused 413. **A file
  name of `../../../app/page.png` landed as `/images/moments/page.png`**, which is the containment
  working. In production (`pnpm build && pnpm start`) `/studio` and both routes answer 404 while `/`
  still answers 200. **`export const dynamic = "force-dynamic"` had to come out of all three files:**
  `nextConfig.cacheComponents` rejects route segment config outright, and with it on a handler is
  uncached unless it opts in with `"use cache"`.

**T-123: Studio shell and collection list**

- `/studio`: `notFound()` in production, `noindex`, sidebar of collections, list of records with their
  title and date, and a "New" button. Uses the portfolio's tokens and shared components.
- Notes: `Studio.tsx` is only the frame (sidebar plus the open collection) and `CollectionEditor.tsx`
  owns one collection's data, save state and list. The editor is **keyed on the collection name**, so
  switching collection remounts it with empty state; that is not a style preference but the way
  around the React Compiler lint rule `react-hooks/set-state-in-effect`, which rejects clearing the
  previous collection's records synchronously in an effect. The same rule had already forced the
  document viewer's image mode to drop its reset effect in T-052.

**T-124: Record form and all field kinds**

- Field kinds: text, textarea, paragraph list, date, select, chips, checkbox, number, url, image
  upload, file upload, and the nested shapes (the moment certificate, project results, socials).
- Upload fields show the current file, a preview for images, and a replace button.
- Acceptance: a certificate with a PDF and a thumbnail can be added end to end without touching code,
  and it appears in the Moments chapter after a reload.
- Notes: `Field.tsx` renders by `kind`, never by field name, so adding a field to the schema is the
  whole job. Kinds: text, textarea, paragraphs (one textarea, blank lines between entries, because
  prose should not be a list of single-line inputs), date, month, select, chips, checkbox, number,
  url, image and file uploads, plus `group` and `list` for nesting. An optional group such as a
  moment's certificate starts as an "Add certificate" button and can be removed again, so a moment
  without one keeps the key out of the JSON rather than writing nulls. Uploading a certificate file
  sets the sibling `kind` from the extension instead of asking twice, and every upload bubbles its
  repo path up for the commit hint. Chips suggest values already used by the other records, so
  "Teamwork" does not become "teamwork" in the next moment. **`review`, not `done`:** the API side of
  the end-to-end path is verified with curl, but the form itself has not been driven in a browser,
  because this environment has none.

**T-125: Save, export, reorder, delete, commit**

- Save (with the validation summary), delete with a confirmation, move up and down, duplicate, and
  "Export JSON" for a machine that cannot run the dev server. After a save, show the `git add` and
  `git commit` lines for the files that changed.
- Notes: Validation runs on every edit against the same schema the API uses, so Save is only enabled
  when the file would actually be valid, the record list marks which entries have problems, and each
  message sits under its own field. Delete confirms inline, in the row, rather than through
  `window.confirm`. Duplicate appends `-copy` to the id, because an id is a link and two records
  cannot share one. The commit hint lists the JSON file **and** every file uploaded since the last
  save, since a certificate is useless without the PDF beside it.

**T-126: Studio section in the README**

- How to run it, what it writes, why it is development only, and the commit step.
- Notes: README has an "Adding content: the studio" section before the Windows patch note, plus
  `pnpm studio` and `pnpm check:content` in the command table and a line about `public/pdfjs` being
  generated. It also records what the studio deliberately cannot change: the job title, the moments
  subtitle and the photo's alt text.

---

## Phase 13: Hosted studio, database and dynamic parts

**Last, by the owner's instruction:** finish and deploy the site on the dummy data first, then move
content into the database, put the studio online, and drop the placeholders. Decisions D25 and D27.

Why a database at all: the deployed studio writes content, and Vercel's filesystem is read-only at
runtime. Neon free Postgres, Drizzle, and Vercel Blob for uploaded files (CLAUDE.md §20).

| ID    | Title                                      | Size | Depends on     | Status |
| ----- | ------------------------------------------ | ---- | -------------- | ------ |
| T-130 | Neon, Drizzle and the seed                 | M    | T-120          | dropped   |
| T-131 | One content reader: database, JSON fallback | M    | T-130          | dropped   |
| T-132 | Google sign-in restricted to one address   | M    | T-130          | dropped   |
| T-133 | Studio writes to the database and Blob     | L    | T-131, T-132   | done   |
| T-134 | Rooms and post tags become data            | M    | T-131          | review   |
| T-135 | Posts: browse by tag, shareable links      | M    | T-134, T-063   | review   |
| T-136 | Option lists become editable               | S    | T-133          | todo   |
| T-138 | Any number of links, each with an icon     | M    | T-124          | review   |
| T-139 | A colour per toolkit block                 | S    | T-124          | review |
| T-147 | The contact chapter, organised             | M    | T-140          | review |
| T-148 | What was actually not lazy                 | M    | —              | review |
| T-149 | Builds stop breaking the dev server        | S    | —              | review |
| T-150 | Spacing, the hero, marks and motion       | L    | T-093          | review |
| T-151 | Per-call refresh cadence                  | S    | T-148          | review |
| T-152 | The four tiles, and the arrival timing    | M    | T-150          | review |
| T-145 | Chapter 7 becomes "Off the pitch"           | S    | —              | review |
| T-137 | Remove the placeholder content             | S    | T-133, phase 11| review   |

**T-130: Neon, Drizzle and the seed**

- A Neon project, `DATABASE_URL` locally and in Vercel, Drizzle with one table per studio collection
  mirroring `lib/studio/schema.ts`, migrations generated into `/drizzle` and committed.
- A seed command that loads `content/data/*.json` into an empty database, so any environment is one
  command from working, and the JSON files stay meaningful as the starting point.
- Acceptance: a fresh database seeds to exactly what the page shows today; `pnpm typecheck` covers the
  schema; the connection is server-only and never imported into a client component.
- Notes:

**T-131: One content reader**

- `lib/content/read.ts` becomes the only way the page gets content. It queries the database, caches
  for an hour, and **falls back to the JSON seed** when there is no `DATABASE_URL` or the query fails,
  so the site still builds and runs with no database and no network.
- The `/content/*.ts` modules keep owning the types; sections import the reader, not the JSON.
- Acceptance: with `DATABASE_URL` unset the page renders exactly as it does today; with it set the
  page renders the rows; a deliberately broken connection string still renders the page.
- Notes:

**T-132: Google sign-in restricted to one address**

- Auth.js with the Google provider, `AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and
  `ADMIN_EMAIL` as the single allowed address. Callback URLs for the deployed site and localhost.
- `/studio` and every `/api/studio/*` route check the session **on the server** and answer 404 to
  anyone else, so an unauthenticated request cannot even tell the studio exists. The dev-only gate is
  swapped for this, never simply removed.
- Acceptance: signed out, `/studio` and the API are 404; signed in with another Google account, still
  404; signed in as `ADMIN_EMAIL`, the studio loads. Verified on the deployed site, not only locally.
- Notes: if the owner prefers a code emailed to `ADMIN_EMAIL` over Google (open question in
  CLAUDE.md §18), this is the ticket that changes, and it needs `RESEND_API_KEY` (D28).

**T-133: Studio writes to the database and Blob**

- The collection route reads and writes rows instead of files when `DATABASE_URL` is set, validating
  against the same `lib/studio/schema.ts` as before. The upload route sends files to Vercel Blob
  (`BLOB_READ_WRITE_TOKEN`) and returns the URL; locally it keeps writing into `/public`.
- A save **revalidates** the affected content immediately, so the change is live without a redeploy.
- The commit hint disappears in the hosted mode, because there is nothing to commit; it stays in the
  local file mode.
- Acceptance: adding a certificate with a PDF from a phone, signed in, puts it on the live page within
  seconds; an invalid save is refused with the field name and changes nothing; the local file mode
  still works with no database.
- Notes:

**T-134: Rooms and post tags become data**

- The rooms move from the `RoomId` union in `content/rooms/index.ts` into a `rooms` collection, so a
  **new room or post tag is a studio entry, not a code change** (CLAUDE.md §19). Each room keeps its
  id, name, one-liner, icon (chosen from a named list) and key stat.
- The training ground renders however many rooms exist, and the room panel resolves its twist by id,
  falling back to the shared layout for a room the code has no special design for. A new tag must
  never produce a broken page.
- Acceptance: adding a fifth room in the studio shows a fifth card and a working panel with no code
  change; removing one breaks no link that is still on the page.
- Notes:

**T-135: Posts: browse by tag and shareable links**

- ~~A post gains a cover image, a short description and a full body.~~ **Done early, in T-063**, which
  needed the body for its reading view: `cover`, `excerpt` as the description and `body` as
  paragraphs, all editable in the studio, with a `post-cover` upload target. D29 applies, so the body
  is a field and not an MDX file.
- **What is left here:** browsing by tag **across** rooms rather than inside one (T-063 did the
  per-room filter), the tags coming from T-134's `rooms` collection so a new tag needs no code, and a
  `#post-{slug}` deep link so a single post can be shared, which T-063 deliberately left as local
  state.
- Acceptance: a post added in the studio with a cover and body appears under its tag, opens to a full
  read, and is keyboard reachable; a post whose tag was renamed does not vanish silently.
- Notes:

**T-136: Option lists become editable**

- The remaining unions that describe *parts* of the site become editable option lists, the way the
  rooms did: moment types, journey types and social kinds. Validation reads the list rather than a
  hardcoded array, so adding "Scholarship" as a moment type is a studio change.
- **The owner's standing instruction (2026-10-28):** "I want always from my private page to be able
  to add/remove any link or edit it, add/remove any post or edit it, and like that for all, to have
  full control of the content." So the test for every list on the site is not "can a record be
  edited" but "can a *row* be added and removed without a commit". T-138 is the first piece of that,
  and anything that still reads as a fixed set belongs in this ticket.
- Acceptance: a record using a newly added option validates and renders; an option still in use cannot
  be deleted without being told what uses it.
- Notes:

**T-138: Any number of links, each with an icon**

- `profile.socials` is typed `id: "email" | "github" | "linkedin" | "codeforces"`, so there are
  exactly four links and a fifth needs a code change. The owner wants to add, remove and edit links
  freely, which means the union becomes a **slug plus a chosen icon**: `{ id, label, value, href,
  icon }`, with `icon` picked from a named list so a row cannot name an icon that does not exist.
- Everything that switches on the id has to stop: `Contact` uses `id === "email"` to decide `rel`
  and the `mailto:` behaviour (derive that from the href's scheme instead), and the footer maps id to
  an icon (read the field).
- The same change covers the profiles in chapter 4 and the chess room, which are still entries in
  `content/platforms.ts`: a link with no statistics is just a link, and should be addable in the
  studio. A link that drives a **fetch** keeps its handle in `platforms.ts`, because an adapter is
  code; everything else is data. T-077 is the other half of this.
- Acceptance: adding a fifth link in the studio puts it in the contact chapter and the footer with
  the icon chosen, and removing one leaves no gap.

**T-139: A colour per toolkit block**

- The owner asked to be able to colour a toolkit block, "like the C++ block in some specific
  colour". So each skill group gains an optional accent used for its icon tile and chips.
- **The open question is the palette.** CLAUDE.md §17 forbids colours outside the palette, and §5
  gives gold about 5–10% of the screen; six brand-coloured cards would fight both. Two ways:
  a **named list of palette-safe accents** (gold, board blue, navy, success green, danger red,
  plain), which cannot look wrong but cannot be "C++ blue" either; or **adding a small set of accent
  tokens** to §5, which is a palette decision and a decision-log line. Ask the owner which, and do
  not add a free colour picker: a hex field would put any colour on the page, in both themes, with
  no contrast guarantee.
- Whichever it is, the value is a **token name**, never a hex, so dark mode still works and §5's
  "never hard-code a hex in a component" holds.
- Notes: the owner chose **palette-safe accents only**, so the list is `none`, `gold`, `board`,
  `navy`, `green` and `red`, offered as a select in the studio and stored as a name. Each one is
  paired with a foreground in `Toolkit.tsx` and **both themes were measured**, because a filled tile
  needs its own text colour: green and red are dark in light mode and bright in dark mode, so white
  reads on them in one theme and navy in the other (5.61 / 8.61 and 5.59 / 6.69). The defaults keep
  gold to a single card, since §5 gives it 5-10% of a screen. A card with no accent keeps the tinted
  tile it always had, so nothing changed for a card the owner has not touched.

**T-146: Solved counts, from the submissions**

- The owner: "the number of solved problems is not reflected on the table". It was not: the column
  existed but every row was a Codeforces round, and Codeforces does not publish solved-per-contest.
- Notes: **It does, indirectly.** `contest.standings` refuses to answer for one handle (it serves
  the whole scoreboard, megabytes per contest), but `user.status` gives the submission list, and that
  carries both numbers the chapter wanted: **988 distinct problems** with an accepted verdict, and
  the per-round count from `CONTESTANT` submissions only, so practising a round afterwards does not
  inflate what happened on the day. A problem is keyed by contest *and* index, so "2276/C" is not
  "2245/C", and three attempts at one problem count once.
  One extra request a day, about a megabyte, and **allowed to fail on its own**: a rating with no
  solved count is worth more than no card. `count` is capped at 10,000 so a very active account
  cannot turn it into an unbounded download. Undefined rather than 0 when there is nothing to count
  from, so "the call failed" never reads as "solved nothing".
  Chapter 1's tile now **sums** the platforms (988 + 10), because "problems solved" means all of
  them; a rating takes the first platform that has one, since two rating systems cannot be added.

**T-147: The contact chapter, organised**

- The owner: "the section let's work together is not organized ... use the actual coloured icons".
- Notes: it was a crowded left column holding three unrelated things beside a thin right column
  holding one. It reads top to bottom now: **the ask** with the one button that answers it, **every
  link as a tile**, then **the CV** with its own full-width row. No duplicate list (T-140), no
  half-empty column.
  **Brand marks in brand colours** (D34), and the **footer is board blue** like the nav, so the page
  closes on the colour it opens with rather than just stopping. Two brand colours were darkened:
  LeetCode's orange and chess.com's green measure 2.03:1 and 2.41:1 on white, which is recognisable
  but not identifiable, and a shade darker still reads as that orange and that green.

**T-150: Spacing, the hero, the marks and the motion**

- The owner's list: too much white space between chapters, the hero photo and its ring, the "that's
  me" arrow pointing the wrong way, a gold line with no job, Codeforces still wearing a stand-in
  icon, and a wish for the content itself to animate in.
- Notes: **The connectors are out of the page (D35).** Seven legs, each about half a viewport and
  mostly empty, is three and a half screens of nothing on a page meant to be read. A **2px
  reading-progress line** on the nav's bottom edge replaces them: the same "how far am I", in no
  vertical space, scroll-driven in CSS so there is no listener and no JavaScript, and invisible where
  scroll timelines are unsupported, because an indicator that cannot indicate should not draw a line.
  The owner floated a vertical capsule; **D19 already removed a vertical rail** for competing with the
  content, and a 2px line in the nav cannot compete, so the simpler of the two won. The connector
  files stay on disk, unused, as asked.
- **The hero.** The photo is larger (360px against 300) in a **soft squircle with a filled gold block
  offset behind it** instead of a thin ring: a filled shape is a frame, an outline is a border. The
  **note points at the photo** — it sat to its left saying "←", which pointed away, so the arrow is
  the component's job now and `photoNote` is just words, which means the content can never contradict
  the picture again. The **gold underline is gone**: it floated at a fixed 300px under a title it had
  no way to measure, which is exactly why it looked arbitrary. The chalk gestures are arranged as one
  board — markings behind the photo, an X and an O low on the left like a play being drawn — three
  elements, which is §7's budget.
- **The content staggers in** (`.stagger`): each chapter's blocks arrive one after another on the
  chapter's own view timeline. A view timeline has no duration, so the stagger is six `nth-child`
  ranges rather than delays, and anything past the sixth shares the last step instead of falling
  further behind the reading position.
- **Real marks** for Codeforces (its three bars, in its own three colours, so this one ignores
  `currentColor` deliberately) and LeetCode, replacing a trophy and a bracket glyph, in the chapter,
  the table, the contact tiles and the footer.
- **The table**: the judge is its mark rather than its name, the rating change is a quiet tinted pill
  with the sign still in it (so colour is never the only signal), the solved cell reads as a
  fraction, and rows answer the pointer.
- CLAUDE.md §17 now carries the owner's standing rule for any new UI: fit the page, prefer the
  simplest version, follow the conventions a visitor already knows.

**T-152: The four tiles, and the arrival timing**

- The owner: remove the four stat tiles in chapter 1 and put something suitable there, and "I need
  animations as I go to content and not to feel like the content was already there".
- Notes: **The tiles are one panel.** Four separate bordered cards each holding a single number is
  four frames around four short facts. It is one panel divided by hairlines now, with an icon beside
  each number so a figure is recognised before it is read. The numbers are unchanged, because they
  are real: 988 solved and a 1369 rating took actual work to be true (T-146). The icon is **named in
  the content** (`icon: "solved"`) and resolved in the component, following the rule that content
  never names a component and cannot name an icon that does not exist.
- **The animation was finishing where nobody was looking.** The window was `entry 5% cover 18%`: a
  block completed its entrance while still near the bottom edge, and by the time it had been scrolled
  up to where anyone reads, the animation was long over — which is exactly the "already there"
  feeling. It starts a quarter of the way into the block appearing now and ends in **`contain`**, the
  phase where the block is fully inside the viewport.
  **`contain` is also the only safe end**, not just the nicest: the spec puts `contain` after `entry`
  **whatever the block's height**, while a `cover` end landed *before* a late child's `entry 60%`
  start for any block taller than the viewport — the project grid and the contest table both are —
  and an inverted range is not an animation. Caught by working the arithmetic rather than by looking.
- **`.reveal` is gone.** A chapter faded in as one block *and* its children staggered inside it: two
  animations on nested elements, so the chapter arrived finished and its contents then moved within
  it. One mechanism now, which is also the safer half of D31, since nothing holds a whole chapter at
  `opacity: 0`.

**T-162: A blue that looks like white** — status: review

- The owner asked whether the white could become a very light blue. It could, and it should have
  been from the start: `#FFFFFF` was the one colour on a blue-themed site that came from nowhere in
  the palette.
- `--surface` is now **`#FBFDFF`**. Because a tinted surface spends the separation T-161 had just
  bought, `--page` went a step deeper to **`#E4ECF7`** to pay for it. The pair measures **1.190**,
  which is better than T-161's 1.158 and level with dark mode's 1.204 — so the tint costs nothing.
- **Checked against pure white on purpose**: `--surface` vs `#FFFFFF` is **1.020**, and D34's brand
  tiles are literally `bg-white`. At that distance they read as the same white rather than as a
  mistake, which is the only thing that made the tint safe to ship.
- **The re-measure found a defect T-161 had introduced.** Deepening `--tint` dropped success and
  danger on it to **4.39** and **4.38**, under section 13's 4.5 — T-161 had re-checked `muted` on
  the new tint but not those two. The studio's delete button put danger text on exactly that, with
  `hover:bg-tint`. A live failure, found by measuring rather than by looking.
- **No tint satisfies both constraints.** Lighten it until dark green clears 4.5 and it stops
  separating from a tinted page (1.043 against it). So the limit is recorded in §5 — `--tint`
  carries ink and muted only — and the button now uses the underline §13 already prescribes for a
  hover affordance on a light background, which also stops the state being colour alone.
- Corrected a stale comment in `globals.css` that still quoted the **original** palette's success
  and danger ratios (5.26 / 5.24), two palettes out of date.
- Verified on the production build: the compiled `:root` carries both new values and `.dark` is
  untouched.
- Acceptance: lint, typecheck, 20 tests, `check:content` and `build:verify` clean.

**T-161: Pitch lines in the design room, and the white page** — status: review

- The owner: the lines in the design and multimedia room are not good, remove them; and there is
  "a lot of white" that sometimes makes the site look like it has no design or no proper CSS.
- **The lines were football pitch markings, drawn in every room.** `RoomPanel`'s hero rendered
  `PitchLines` whatever room was open, so the design and multimedia room opened on a pitch, and the
  post-card cover placeholder did the same for a design post. Missed until now because the hero is
  shared by all four rooms, so it never looked wrong while testing football. Both removed; each
  room's own twist below the hero is the decoration it needs, and the football room keeps the real
  vertical pitch from T-158.
- **The white was measurable, and the measurement named the fix.** `--page` was `#F4F8FD` against a
  `#FFFFFF` `--surface`: a contrast of **1.066**, which is not a difference anyone can see, so a
  card was not a card and the page read as one flat sheet with hairlines on it. **Dark mode
  measured 1.204 for the same pair** — which is exactly why only the light half was ever
  complained about, and the strongest evidence that the ratio was the problem rather than taste.
- The light page is now `#E8EFF8`, which puts the pair at **1.158**, the same register as dark.
  `--tint` and `--line` had to move with it: at the new page colour the old tint measured 1.054
  against it, so every chip and icon tile would have vanished into the background.
- **Fixed at the token layer on purpose.** Three values corrected all **27** `bg-surface` panels at
  once. The alternative — a shadow on each card — would have been 27 edits, would have contradicted
  section 5's "no heavy shadows", and would have been a thing to keep in sync for ever.
- Re-measured as *text* afterwards, because deepening a background moves every ratio sitting on it:
  ink 13.29, muted 5.13, success 4.84, danger 4.83 on the new page, and muted 4.65 on the new tint.
  All still past 4.5 (section 13). The rule is now in §5: change `--page` again and re-measure all
  five.
- The contest table gained a **filled header row**: it was white from its first row to its last, so
  the column names read as another line of data rather than as the thing naming the columns.
- Verified on the production build: the compiled `:root` carries the three new values, `.dark` is
  untouched, the room hero's pitch className appears in zero chunks, and the football room's full
  pitch is still bundled.
- Acceptance: lint, typecheck, 20 tests, `check:content` and `build:verify` clean.

**T-160: The viewer's full-screen button, which was never one** — status: review

- The owner: the full-screen button in the CV does not work; check the same kind of thing elsewhere.
- **It was not a full-screen button.** `DocumentPdfView` drew `Maximize2` — the universal
  full-screen mark — on a control labelled "Fit to width" whose action was
  `setZoomIndex(ZOOM_STEPS.indexOf(1))`. Two faults at once: the icon promised something the code
  never did, and **100% is the state the viewer opens in**, so pressing it changed nothing at all.
  Both halves had to be reported as "not working", because from outside they are the same thing.
- **Real full screen is now in the viewer header** (`DocumentViewer`), not in either view, because
  the CV and a certificate want it equally and the panel is what is worth filling the screen with —
  the title, Download and Close go full screen with the document. The desktop sizing
  (`md:h-[90vh] md:max-w-[1100px]`) is undone while full screen, or the panel would sit letterboxed
  in the middle of a screen it had just asked to fill.
- **It is not drawn where it cannot work.** `document.fullscreenEnabled` and the presence of
  `panel.requestFullscreen` are both checked; Safari on iPhone has neither for an arbitrary element.
  That is the lesson of the control it replaces, applied to its replacement.
- **Esc in full screen leaves full screen without closing the document.** `useDialog` listens for
  Escape in the bubble phase, so a capture-phase guard on the viewer stops it while the panel is the
  fullscreen element. Without it one key would do both and drop the reader back on the page.
- **The same class of problem, found in the sweep:** the **image view had no reset at all**. Its
  percentage was plain text, so the only way back from a zoom was the double-click — a gesture, not
  a control, and unreachable from a keyboard. In both modes the percentage is now the reset, and it
  is **rendered as a button only while there is something to reset**, so there is never a dead
  control and never a greyed-out one sitting there on open.
- Verified on the production build: the new strings are in the viewer chunk, and neither
  "Exit full screen" nor `react-pdf` is in the initial chunks — the viewer is still only loaded on
  first open.
- Acceptance: lint, typecheck, 20 tests, `check:content` and `build:verify` clean.

**T-159: The same treatment for two more motifs, and a shared vocabulary** — status: review

- The owner, after T-158: do the same for featured projects and problem solving; in "Off the pitch"
  remove "the circle that has a diamond in it"; and the lines with dots at their ends are great, so
  use that in the whole project if it can be organised well.
- **Projects** was a corner arc and a ball curling into the box — a set piece, not a project, the
  same pun-over-chapter mistake T-158 fixed in chapters 1 and 2. Now **a window**: frame, bar and
  three dots. It is what a built thing looks like, and it needs no explaining.
- **Problem solving** was brackets and a rating line. Not wrong, but the chapter already draws a
  **real rating chart as content**, so the background repeated the same figure in fainter ink. Now
  **a graph** — five nodes, five edges — which is what the chapter is about and is also the
  owner's favourite shape in this vocabulary.
- **"Off the pitch"** loses the ball. A circle with a pentagon inside it did read as a circle with a
  diamond in it at that size and opacity. Football is not unrepresented: the chapter's room card
  carries a drawn football, where it is big enough to be one. The knight's move and the puzzle notch
  stay and are repositioned to hold the space the ball had.
- **The vocabulary is now deliberate**, and the condition is in CLAUDE.md §7: a line with a dot at
  each end goes where a chapter's subject is **made of connections** — the journey's road and
  stations, the problem-solving graph, the knight's move, the projects window's three dots — and
  nowhere else. The person, the toolbox, the trophy and the whistle stay outline shapes, because a
  toolbox made of nodes would be a puzzle rather than a toolbox.
- Verified on the production build: all five retired path strings are absent, all five new ones are
  present, and the dots now appear in exactly four of the eight motifs.
- Acceptance: lint, typecheck, 20 tests, `check:content` and `build:verify` clean.

**T-158: Two motifs that meant nothing, and a football room with two pitches** — status: review

- The owner: the thing in the background "like a stadium" is not representative — put something
  football-shaped where football belongs and make it look good there — and the toolkit's dots and
  lines "do not reflect anything".
- **Both motifs failed section 7's own rule.** Chapter 1's was a centre circle inside a boundary
  box, which is a pitch, behind the paragraph where the owner introduces himself. Chapter 2's was a
  4-3-3 of dots behind a chapter about languages and frameworks. The eyebrows are football puns
  ("kick-off", "the squad") and the drawings had followed the pun rather than the chapter. Now a
  **person with a signature** and a **toolbox**.
- **The football room was drawing two pitches at ninety degrees to each other.** `PitchLines` put a
  *vertical halfway line* on it — a landscape pitch — while three CSS borders drew a *vertical*
  pitch with goals top and bottom, and the formation data settles the argument: the keeper is at
  y=92 and the striker at y=16, so the pitch is vertical. That contradiction is what made it look
  like a muddle rather than a board.
- `PitchLines` gained a **`pitch` variant**: one vertical pitch at the real ratios of a 105m by 68m
  pitch (a 40.3m penalty area is 166 of 280 units across, 16.5m is 60 of 380 down), stretched with
  `preserveAspectRatio="none"` to exactly the box the players are positioned in — which is required,
  not cosmetic, because the players are placed as percentages of that box. The CSS borders are gone.
- **Straight lines and spots only when stretched.** Squashing the drawing to its container leaves a
  straight line straight and a 3px spot a spot, but turns a circle into a visibly wrong ellipse, so
  the centre circle is drawn only at the shape's own proportions. That is why the pitch has spots
  rather than a circle in the room.
- The hero and the project card thumbnails keep the minimal `markings` variant, so nothing else
  changed look.
- Verified on the production build: neither old path string appears in the page, both new ones do,
  and the hero still carries the gesture rather than the full pitch.
- Acceptance: lint, typecheck, 20 tests, `check:content` and `build:verify` clean.

**T-157: The entrance becomes a one-shot** — status: review

- The owner, after T-156: the numbers animate now, but everything else — text, cards, whatever —
  should arrive "slides show way… to be noticed that they displayed". The second time of asking.
- **The mechanism was the problem, not the tuning.** A view timeline has no duration: progress is a
  pure function of scroll position, so an entrance only advances while the wheel is turning and is
  finished the instant it stops. Scroll in one flick and every block below has already completed;
  scroll slowly and blocks sit half-faded, which reads as dim content rather than arriving content.
  No amount of retuning the range fixes that, which is why T-152 and T-153 both improved it and it
  still did not feel like anything appeared.
- **Now a one-shot**: 0.55s over 28px, played once as each block reaches the screen, 70ms cascade
  **per batch** (`components/layout/RevealOnScroll.tsx`). Per batch rather than per `nth-child`
  because a delay in the CSS would make a single late card hang a third of a second before moving,
  while a row of cards arriving together should follow one another.
- **D31's rule is kept even though its mechanism is replaced.** D31 refused an observer because it
  meant a client component setting `opacity: 0` on real content. Answered rather than ignored: the
  stylesheet hides nothing on its own — `reveal-pending` is behind `html[data-reveal="on"]`, set
  only once the script runs, and applied **only to elements below the fold at that moment**. So a
  JavaScript failure leaves readable content readable, hydration cannot blink anything already on
  screen, and the worst case strands only blocks nobody has scrolled to. `html:not([data-reveal])`
  keeps the old scroll-linked version for a browser with no JavaScript.
- No markup changed: it reads the same `.stagger` containers the CSS already used, with the same two
  exclusions (a container that staggers its children does not animate itself, nor does an element
  holding one further down).
- Measured: **207.5 → 207.8 KB gz**. Verified in the build output that the server-rendered markup
  contains no `reveal-pending`, no `data-reveal` and no `opacity:0`, that the reduced-motion
  override compiled, and that the fallback is scoped to `html:not([data-reveal])`.
- Acceptance: lint, typecheck, 20 tests, `check:content` and `build:verify` clean.

**T-156: Scroll loading and scroll animation — what was missing** — status: review

- The owner asked for a full lazy-loading and scroll-animation pass over the finished page,
  explicitly "don't redesign or rewrite anything, only ADD", "first look at what's already there and
  reuse it", and "follow CLAUDE.md (especially §8, §9, D31)".
- **Most of the list already existed**, which is why the survey came before the code: the 400px
  `IntersectionObserver` (`lib/useLazySection.ts`), the skeleton-and-`defer` path with a matching
  `minHeight`, anchor jumps that mount a deferred section before scrolling
  (`scrollToChapter` → `requestSection`), all four overlays split by `next/dynamic` and prefetched on
  hover, focus and touch, lazy images with a `bg-tint` box, the 16px rise, the nested per-card
  stagger (T-153), the 280ms drawer/sheet entrance, and `prefers-reduced-motion` throughout.
  Rebuilding any of it would have been the actual failure mode here.
- **Added: counting numbers.** `lib/useCountUp.ts` + `components/ui/CountUp.tsx`, on the Codeforces
  rating and solved count, the LeetCode solved count and the repository count. It starts at the real
  value — the zero is set after hydration while the element is off screen, so it is never seen, and
  the server-rendered markup carries the true number rather than a 0. A figure already on screen at
  load does not animate. A live update (D30) retargets or replaces it. The span reserves its final
  width in `ch` with `tabular-nums`, so a 1-digit-to-4-digit count shifts nothing.
- **Added: near-viewport idle prefetch of overlays.** `LazySection` gained `prefetch`, a list of
  overlay **names** so `app/page.tsx` stays a server component (a function prop could not cross that
  boundary). It reuses the observer already there, fires on idle, and `lib/idle.ts` declines on
  `saveData` or a 2g connection. Only the four chapters that hold a trigger name one.
- **Added: paged lists.** `lib/useIncrementalList.ts`, six at a time, in the room panel's posts
  grid. The **button is always rendered when there is more** and the sentinel only presses it early:
  a sentinel alone strands a keyboard or screen-reader user at item six. Reset is keyed on the
  filter, not the array, because a filtered array is new every render.
- **Declined, with reasons**, all three colliding with a recorded decision *and* with the owner's
  own rule that content must be visible without JavaScript: gating all eight chapters behind
  skeletons (D20 reversed exactly this, measured); `placeholder="blur"` (no `blurDataURL` exists for
  a runtime content path — §8 point 6); re-adding the chalk connectors (D35 deleted them at the
  owner's request, and the chapter motif already draws itself on scroll).
- Measured: initial JavaScript **207.0 → 207.5 KB gz**, from the scripts the prerendered page loads.
  Verified in the build output that no panel or pdf.js code is in the initial chunks, that all four
  real numbers and both chart text summaries are server-rendered, and that each count-up span
  carries an exact `min-width`.
- Acceptance: lint, typecheck, 20 tests, `check:content` and `build:verify` clean.

**T-154: Five removals and one crop** — status: review

- The owner: take the interest pills and the "THE GAME PLAN" title off the hero; remove the four
  things beside "Who I am" completely; the background gestures are either representative of their
  section or gone; and the photo needs some space above the head.
- **The hero carries only what nothing else can.** The pills named Football, Chess, Puzzles and
  Design — which are the four rooms chapter 7 is built from — and the tagline directly above them
  already lists the same four in a sentence. The eyebrow went with them. The load ladder was
  **recut rather than left with gaps**: five even 100ms steps ending at 1.0s, inside section 9's
  1.2s budget, because even spacing is what makes it read as one movement.
- **Chapter 1's four numbers are deleted, not redesigned.** Every one of them summarised something
  the page proves properly further down, with provenance the summary could not carry: the project
  count is chapter 3, the solved count and the rating are chapter 4's live cards with their own
  freshness lines, the awards count is chapter 6. `content/stats.ts` and
  `components/sections/about/HeadlineStats.tsx` are deleted with them, which removes the chapter's
  only client component and its only reason to fetch — chapter 1 is server-rendered prose now, with
  no JavaScript at all. `lib/useLiveStats.ts` is untouched and still shared, so chapter 4 asks each
  platform exactly once as before.
- **One background gesture per section, representative or absent**, written into CLAUDE.md §7 as a
  rule rather than applied once. The hero's floating X and O were markers for a play nobody was
  drawing, and the pitch markings behind a chapter called **"Off the pitch"** were decoration
  arguing with its own heading — and that chapter already has a representative drawing, the motif
  with the ball, the knight's move and the puzzle notch. Both removed. The hero keeps its pitch
  markings because the tactics board is the site's concept (D4). Chalk used as *content* — a project
  card's thumbnail, the football room's pitch — is untouched, because it is not a background.
- **The photo is cropped `object-top`.** Measured rather than nudged: the source is 433x577, so a
  square `object-cover` crop centres itself and begins at y=72, which is within a few pixels of the
  top of the owner's head — exactly the "no space above my head" the owner described. Anchoring the
  crop to the top of the source restores about 75px of headroom and is the right default for any
  portrait, since a face sits near the top of its frame and a centred crop takes the gap above it
  first. It will hold for the real photo too, which is the point of fixing it as a rule.
- The studio's `interests` field is kept but **no longer required**, with help text saying it is not
  currently shown. The data is the owner's and the four rooms are the same four interests; a field
  that silently renders nowhere is worse than one that says so.
- Acceptance: lint, typecheck, 20 tests, `check:content` and `build:verify` clean; confirmed in the
  prerender that the eyebrow, the pills and all four numbers are absent and the crop class is
  present.

**T-153: The token, the ring, the per-item arrival, and what is still fake** — status: review

- The owner handed over a GitHub token, answered "neither for now" on AtCoder and CodeChef, and kept
  the two-minute polling as it is ("I do not want websockets"). Then a list: ask for the CV and the
  other placeholder documents and say where they go, fixing whatever needs fixing afterwards; remove
  "fastest way to contact me" and the subheading under the availability line; the new photo outline
  looks bad, so simplify or go back; animate the content "as I go with the content, something after
  another, only when I go through it" rather than a whole chapter at once; and remove the favourite
  topics.
- **`GITHUB_TOKEN` is in `.env.local`, and it works.** Called the GraphQL API with it before writing
  anything down: 222 contributions in the trailing year and 14 public repositories owned, which is
  exactly what the static fallback claimed, so the fallback was right and the heatmap simply had no
  token. The adapter's own filter (`ownerAffiliations: OWNER`) matters here — the same query without
  it returns 17, counting forks. **The deployed site still needs the variable set in Vercel.**
- **The photo is a circle with a gold ring again**, which is what D7 specified all along. T-150 tried
  a squircle with a filled gold block offset behind it; the owner looked at it and said it was bad,
  and section 17's second question ("is this the simplest version of it?") already had the answer
  written down. The 340px size stays, because that part was an improvement.
- **The entrance now goes one level deeper.** `.stagger` animated a chapter's *direct children*, so a
  grid of four cards was a single subject and the grid arrived as one object the moment it appeared —
  which is the complaint, precisely. The grids carry `.stagger` too now, so each **card** is the
  subject of its own view timeline and rises when it reaches the reading position. Applied to the
  toolkit, project, moment, room, post and journey grids, the two about columns and their paragraphs,
  and chapter 4's cards. **A container that staggers its children does not animate itself**
  (`.stagger .stagger, .stagger > *:has(.stagger)`), because the nested pair is the mistake T-152
  removed with `.reveal`; `:has()` is safe to lean on because every browser with scroll-driven
  animations has had it for longer. The contest table stays one subject on purpose: eight rows
  fading in separately is noise, and a table is read as a unit.
- **"Favourite topics" is deleted**, chips and content array both. It was six words of
  `TODO(content)` that had never been filled in, and in the one chapter where every other number is
  fetched from the platform that owns it, a self-declared strength is the only thing a visitor cannot
  check (section 11).
- **The contact chapter lost two lines**: the "No form, no newsletter" paragraph and the
  "fastest way to reach me" chalk note. What is left is one sentence and one button, and with nothing
  stacked under either side `md:items-center` finally centres what it says it centres.
- **The CV thumbnail is optional** (`components/ui/CvThumb.tsx`, shared by the contact card and the
  moments panel). Requiring it made "put your real CV up" a two-part job — export the PDF *and* crop
  its first page — and, worse, a real PDF left beside the old placeholder's thumbnail would have
  previewed a document that no longer existed. With no `thumb` the card shows a document tile, the
  same size, so nothing reflows. The studio field is no longer required and says so.
- **The placeholder CV is renamed** `/cv/Mohammed-Shareef-CV.pdf`, which is also what the Download
  button saves as, so dropping the real PDF at that path is the whole job. Every other file the site
  is still faking — the photo, four moment photos, two certificates and their thumbnails, three
  project covers, six design pieces — is listed with its exact path and its studio field in
  **`ASSETS.md`**, along with the content that is placeholder prose rather than a file.
- Acceptance: lint, typecheck, 20 tests and `build:verify` clean; checked that the compiled CSS
  carries the nesting rules, that no chapter renders "Favourite topics", and that the removed contact
  lines are absent from the prerender.

**T-151: Per-call refresh cadence**

- The owner wants the numbers "as quick as possible such that to not be costly", suggesting two
  minutes.
- Notes: two minutes is right for the small calls and wrong for the big one, so the cadence is **per
  request**: Codeforces 2 minutes, chess.com 5, LeetCode 10 (the endpoint is unofficial, so being a
  quiet neighbour beats minutes), GitHub 15 (a GraphQL query against an hourly token budget), and the
  **Codeforces submission list once a day** — it is about a megabyte and exists only for the solved
  counts, which move by one or two a day. Fetching that every two minutes would be 700 MB a day to
  watch a number change twice. The route sets each platform's own `s-maxage`, verified:
  codeforces 120, chesscom 300, leetcode 600, github 900, each with a week of
  `stale-while-revalidate` so an upstream outage at the moment a window expires costs nobody a blank
  card.

**T-149: Builds stop breaking the dev server**

- The owner: "page keeps refreshing and like that fix it". Not a bug in the site.
- Notes: `next dev` and `next build` **both own `.next`**. I ran `pnpm build` a dozen times today to
  verify changes while the owner's dev server was running, and each one rewrote `BUILD_ID`, the
  manifests and every chunk filename. The page already open in the browser then asked for chunks
  that no longer existed, so the dev client reloaded it — and kept reloading, about once a second.
  The log said so plainly: a full document load every 1.1s, **no errors at all**, and
  `.next/dev/build-manifest.json` four hours older than the `.next/BUILD_ID` sitting beside it.
- Fixed two ways. The immediate one: stop the dev server, delete `.next`, start it again (done; the
  page now references 18 chunks and all of them answer 200). The lasting one: `next.config.ts` reads
  `distDir` from `NEXT_BUILD_DIR`, and **`pnpm build:verify`** runs the same content check and the
  same production build into `.next-verify`. Verified that it leaves `.next` without a `BUILD_ID`
  and the dev manifest's timestamp untouched, so it cannot disturb a running server. `pnpm build`
  is deliberately unchanged, because that is the command Vercel runs.
- CLAUDE.md §16 now states the rule, since nothing in the code reveals it.

**T-148: What was actually not lazy**

- The owner: "no lazy loading or not properly done". Correct, and worse than it looked.
- Notes: **every chalk shape was a client component importing Framer Motion**, and the hero renders
  five of them, so the first load carried an animation library to draw static SVG — nothing on the
  page passes `draw`. They are server components now and `draw` is CSS. The **chapter connector**,
  the one real Framer user, loads after hydration (`ChapterConnectorLazy`, `ssr: false`, with a
  reserved height so nothing shifts): the road is decoration and has no business blocking the first
  paint.
  **Measured, before and after: 256 KB gzipped to 207 KB.** What is left is React and the App Router,
  about 170 KB, which is Next 16's floor — so section 14's "120 KB total" was never reachable and now
  states the floor plus a budget for our own code. Confirmed still lazy: the panels, the document
  viewer and pdf.js are in none of the initial chunks.
  Images were already correct (`next/image`, lazy by default, explicit `sizes`, `priority` only on
  the hero); what they lacked was a placeholder, so every image box is now `bg-tint` while it loads.
  Not `placeholder="blur"`: that needs a `blurDataURL`, and these are runtime content paths, not
  static imports, so there is no blur to generate without inventing one.

**T-145: Chapter 7 becomes "Off the pitch"**

- The owner asked for a name that is not "Training ground", because a training ground is still the
  workplace and this chapter is about what happens away from it. Chosen from four options; the
  eyebrow stays "beyond the code", which now reads as the explanation above the name.
- Notes: one change in `content/chapters.ts`, which the nav, the menu and the connector all read, so
  the title, the nav link and the road's "up next" label moved together. CLAUDE.md §6 and §7 updated.
  The room **icons are the thing itself** in the same change (T-140): a ball and a knight rather
  than a goalpost and a royal crown.

**T-137: Remove the placeholder content**

- Delete the generated placeholder photos, certificates, CV and `// TODO(content)` markers once the
  real content is in (phase 11 and T-133). Delete the `/dev/ui` playground if T-114 has not already.
- Acceptance: no "Your Name", no placeholder image and no `TODO(content)` left anywhere in the
  shipped site; `pnpm check:content` passes against the real data.
- Notes:

---

## Phase 14: GitHub Pages and the private editor (2026-12-24)

The owner chose GitHub Pages, which replaces the Vercel and Neon plan (CLAUDE.md D36 to D38). T-115 and
T-130 to T-132 are `dropped` for that reason; T-133's goal is met by commits instead of a database.

| ID    | Title                                                        | Status |
| ----- | ------------------------------------------------------------ | ------ |
| T-170 | Static export, base path, bundled fonts, deploy workflow     | review |
| T-171 | Stats fetched before each build and every six hours          | review |
| T-172 | Private editor that publishes through GitHub                 | review |
| T-173 | Sections, rooms and links as data; custom sections           | review |
| T-174 | Posts at their own address, filter by tag, problem solving posts | review |
| T-175 | Starter content from the CV; placeholders removed            | review |
| T-176 | Hero move, project plays, journey route, theme spread        | review |

Still open: T-136 (option lists), T-101 (performance on the live address), T-141 and T-142 (a list of
prepared contests, and "see all" for the journey and toolkit), and T-114, going live.

---

## Phase 15: The redesign (2026-12-25)

A new visual identity and separate pages, approved by the owner before the build (CLAUDE.md D39).

| ID    | Title                                                          | Status |
| ----- | -------------------------------------------------------------- | ------ |
| T-180 | Tokens, two fonts, logo, climbing line, dark mode              | review |
| T-181 | Home, projects, case studies, problem solving, about           | review |
| T-182 | Posts, certificates, hobbies, own pages, 404                   | review |
| T-183 | Editor restyled, with a live preview and a place per section   | review |
| T-184 | Old hash links sent to their new pages                         | review |
