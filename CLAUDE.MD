# CLAUDE.md: "The Strategist" portfolio

This file is the source of truth for building this portfolio. Read it fully before writing code, and follow the decisions here. If a change is needed, update this file in the same change and add a line to the **Decision log** at the bottom.

**Work is planned in `TICKETS.md`.** Before doing any task, open TICKETS.md, follow its "How to work through the tickets" instructions, and keep each ticket's status up to date.

**Design mockups are in the `/mockups` folder** (exported from Google Stitch). Look at the matching mockup before building any section or panel (section 15).

---

## 1. Project overview

- **Owner:** Your Name (placeholder, replace in `content/profile.ts`).
- **Title:** Software Developer & Competitive Programmer.
- **Tagline:** "Software developer and competitive programmer with interests in football, chess, puzzles and design."
- **Who it's for:** recruiters, internship and job applications, freelance clients, and anyone the owner sends it to. The goal is for visitors to **get in touch** or **download the CV**.
- **Focus:** programming (projects, skills, competitive programming) is the main story. Hobbies are a secondary, fun chapter.
- **Language:** English only. Left-to-right layout.

## 2. Core decisions (do not change without updating the decision log)

| #   | Decision                | Choice                                                                                                                                                                                                                                                                                                            |
| --- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Page structure          | **One long single page.** Every section lives on `/`. There are no separate routes for the main content.                                                                                                                                                                                                          |
| D2  | Detail views            | Project case studies, hobby rooms and the full "Moments" list open as **lazy-loaded overlay panels** (a full-height side drawer on desktop, a full-screen sheet on mobile) on top of the page, with no navigation away from it. Each has a shareable hash (`#project-matchday-stats`, `#room-chess`, `#moments-all`). The moments panel is `#moments-all`, **not** `#moments`, because section 6 already gives the moments chapter the id `moments` (D22). |
| D3  | Loading                 | **Lazy where it buys something** (revised, D20): images load lazily, live stats are fetched only when their section nears the viewport, and heavy client libraries load inside the components that need them. Chapter markup is **not** held behind a skeleton: chapters are server components, so their markup is already in the payload and they ship no client JavaScript, and gating them would only remove the content from the crawlable DOM. |
| D4  | Theme concept           | **"The Strategist"**: a coach's tactics board, with chalk-white hand-drawn lines, dotted play-arrows and X/O markers over deep blue. Storytelling layout with playful illustrated details.                                                                                                                        |
| D5  | Navigation style        | Sticky top nav with **direct chapter links** at `xl` and wider, and the full-screen menu below that. No persistent rail. The chapter you are in is marked gold in both. The sense of place comes from the `ChapterConnector`: between every pair of chapters a full-width road draws itself as you scroll, numbered from the station you are leaving to the one you are arriving at. |
| D6  | Theme modes             | Light and dark, with a toggle. The default follows the operating system, and the user's choice is remembered.                                                                                                                                                                                                     |
| D7  | Profile image           | The owner's **real photo** (no avatar), shown in a circle with a gold ring and a handwritten "← that's me!" chalk note.                                                                                                                                                                                           |
| D8  | Competitive programming | Its **own main chapter** with live stats, because it's part of the title. It is **not** a hobby room.                                                                                                                                                                                                             |
| D9  | Hobby rooms             | Football, Chess, Puzzles, Design and multimedia. Each has its own themed twist inside the shared palette.                                                                                                                                                                                                         |
| D10 | Achievements framing    | The section is called **"Moments that shaped me"**: it's about the moments, memories and skills gained, not the certificates themselves.                                                                                                                                                                          |
| D11 | Live stats              | Codeforces, LeetCode, chess (lichess and/or chess.com) and GitHub, fetched through a cached server proxy, never directly from the browser.                                                                                                                                                                        |
| D12 | Copyright               | Football visuals stay generic. **No real club crests, league logos, player likenesses or game branding** (e.g. no FIFA/EA FC card styling).                                                                                                                                                                       |
| D13 | Documents               | The CV and every certificate can be **opened full size and read** in a built-in document viewer, not just seen as a thumbnail. Each one can also be downloaded or opened in a new tab (section 7, "Document viewer").                                                                                             |
| D23 | Content studio          | **Owner-editable content is added through `/studio`, not by editing code** (section 19). Moments, projects, posts, journey entries, skills and the profile live in `/content/data/*.json`; the studio and its API run in development only, and the owner commits what they add. |

## 3. Tech stack

| Area      | Choice                                                                                     | Why                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Framework | **Next.js (App Router) + TypeScript**                                                      | Image optimization, code splitting with `next/dynamic`, and server route handlers for the stats proxy |
| Styling   | **Tailwind CSS**, with CSS variables for design tokens                                     | Tokens switch between light and dark with one class                                                   |
| Animation | **Framer Motion** (`motion`, `useScroll`, `useInView`)                                     | Scroll-linked chalk lines and section reveals                                                         |
| Theme     | `next-themes` (class strategy on `<html>`)                                                 | No flash of the wrong theme on load                                                                   |
| Icons     | `lucide-react` + custom SVGs for the knight and the football                               | Line icons that match the chalk style                                                                 |
| Charts    | Lightweight custom SVG, or `recharts` loaded only inside the stats chapter                 | Keeps the main bundle small                                                                           |
| Forms     | Contact form posts to a route handler → email service (Resend or Formspree; open question) |                                                                                                       |
| Hosting   | Vercel                                                                                     | Serverless functions for the stats proxy, plus its edge cache                                         |
| Content   | Typed TS/JSON files in `/content`, and MDX for case studies and posts                      | Owner can edit content without touching components                                                    |

Package manager: **pnpm**. Node version: LTS.

## 4. Folder structure

```
/app
  layout.tsx            # fonts, ThemeProvider, metadata
  page.tsx              # the one long page: composes all sections in order
  studio/page.tsx       # the content studio (section 19). Development only.
  api/stats/[platform]/route.ts   # cached stats proxy
  api/contact/route.ts  # contact form handler
  api/studio/collection/[name]/route.ts   # read and write a content collection (dev only)
  api/studio/upload/route.ts              # write an uploaded file into /public (dev only)
/components
  layout/   Nav.tsx, Footer.tsx, ThemeToggle.tsx
  chalk/    ChalkArrow.tsx, ChalkCircle.tsx, ChalkX.tsx, PitchLines.tsx, ChapterConnector.tsx
  ui/       Card.tsx, Chip.tsx, Button.tsx, SectionHeader.tsx, Skeleton.tsx, Drawer.tsx, StatTile.tsx
  sections/ Hero.tsx, About.tsx, Toolkit.tsx, Projects.tsx, CompetitiveProgramming.tsx,
            Journey.tsx, Moments.tsx, TrainingGround.tsx, Contact.tsx
  panels/   ProjectPanel.tsx, RoomPanel.tsx, MomentsPanel.tsx
  rooms/    FootballRoom.tsx, ChessRoom.tsx, PuzzlesRoom.tsx, DesignRoom.tsx
  studio/   Studio.tsx, CollectionEditor.tsx, RecordForm.tsx, Field.tsx
/content
  profile.ts  skills.ts  projects/*.mdx  journey.ts  moments.ts  rooms/*.ts  posts/*.mdx  platforms.ts
  data/*.json           # what the studio writes; the files above import it and own its type
/lib
  stats/codeforces.ts  leetcode.ts  lichess.ts  chesscom.ts  github.ts  types.ts
  studio/schema.ts  studio/validate.ts  studio/files.ts
  documents.ts  useLazySection.ts  useActiveChapter.ts  useDialog.ts
/scripts
  copy-pdfjs-assets.mjs # copies the pdf.js worker and fonts into /public/pdfjs
/public
  images/ (photo, project screenshots, moment photos, certificates)
  cv/YourName-CV.pdf
/styles
  globals.css           # tokens (section 5)
/mockups                # Google Stitch mockups: visual reference for every section (see section 15). Not shipped.
CLAUDE.md  TICKETS.md
```

## 5. Design tokens

Define these as CSS variables in `globals.css`, with light values on `:root` and dark values on `.dark`. Map them into Tailwind (`colors.page`, `colors.board`, etc.). **Never hard-code hex values in components.**

### Colors

| Token       | Light                   | Dark                    | Use                                                             |
| ----------- | ----------------------- | ----------------------- | --------------------------------------------------------------- |
| `--page`    | `#F4F8FD`               | `#06142A`               | Page background                                                 |
| `--surface` | `#FFFFFF`               | `#0E2547`               | Cards, panels                                                   |
| `--border`  | `#D3E1F2`               | `#1D3C68`               | Card borders, dividers                                          |
| `--board`   | `#1B4F95`               | `#0F3466`               | Tactics-board bands: hero, nav, training ground                 |
| `--navy`    | `#0B2545`               | `#081D38`               | Deepest blue, used for contrast blocks                          |
| `--ink`     | `#0B2545`               | `#E9F2FF`               | Primary text                                                    |
| `--muted`   | `#4D6588`               | `#9BB5D8`               | Secondary text                                                  |
| `--tint`    | `#DDEAF8`               | `#12305A`               | Chips, icon tiles, skeletons                                    |
| `--gold`    | `#FFC93C`               | `#FFC93C`               | Primary buttons, highlights, active state, photo ring, trophies |
| `--on-gold` | `#3A2A00`               | `#3A2A00`               | Text on gold                                                    |
| `--chalk`   | `rgba(255,255,255,.28)` | `rgba(220,235,255,.18)` | Chalk lines on board areas                                      |
| `--success` | `#1F9D6B`               | `#3FD09A`               | Rating gains, "Accepted"                                        |
| `--danger`  | `#D64545`               | `#FF7A7A`               | Rating losses                                                   |

Rules:

- Gold covers about **5–10%** of any screen. It's a highlight, not a background, except on small accent cards.
- Text on `--board` is always white or `#DCEBFF`.
- Dark mode is "a night match under floodlights": same layout, deeper blues, softer chalk.
- No purple gradients, neon or glow effects.

### Typography

| Role                        | Font    | Weight | Size (desktop / mobile)    |
| --------------------------- | ------- | ------ | -------------------------- |
| Display (hero name)         | Sora    | 700    | 64 / 38px                  |
| H2 (chapter title)          | Sora    | 700    | 36 / 28px                  |
| H3 (card title)             | Sora    | 600    | 18 / 17px                  |
| Body                        | Manrope | 400    | 17 / 16px, line-height 1.6 |
| UI and labels               | Manrope | 600    | 13–14px                    |
| Chalk notes, chapter labels | Caveat  | 600    | 22–24px                    |

Load the fonts with `next/font/google` and include fallbacks. Use Caveat **sparingly**: chapter labels, the photo note, "The memory" quotes and year markers only. Keep running text at most about 65 characters wide.

### Shape and spacing

- Card radius 14–16px, chip radius full, button radius full.
- Cards have a 1px `--border` border and no heavy shadows. On hover they lift 3px and the border turns gold.
- Section vertical padding: 96px desktop, 64px mobile. Side gutter at least 16px on mobile.
- Max content width: 1200px.

## 6. Page structure (in order)

Each chapter has a `SectionHeader`: a Caveat label (e.g. "Chapter 3 · set pieces") above a Sora title, with an optional "View all →" on the right. Each section has an `id` used by the nav and the progress bar.

| #   | id         | Label / title                                                      | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --- | ---------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0   | `top`      | **Hero** (board band)                                              | Circular photo with gold ring and "← that's me!" note. Gold label "THE GAME PLAN", name, title "Software Developer & Competitive Programmer" (gold marker under "Competitive Programmer"), tagline, dashed interest pills (Football, Chess, Puzzles, Design), gold "View my projects" button, outlined "Let's talk" button. Chalk background: curved dashed arrow, X/O markers, faint center circle. **Loaded eagerly. This is the only section that isn't lazy.** |
| 1   | `about`    | Chapter 1 · kick-off / **Who I am**                                | About paragraph, plus a 2×2 grid of stat tiles: Projects, Problems solved, Contest rating, Awards.                                                                                                                                                                                                                                                                                                                                                                 |
| 2   | `toolkit`  | Chapter 2 · the squad / **My toolkit**                             | 4 cards (Languages, Frameworks, Data and tools, Design), each with an icon tile and skill chips.                                                                                                                                                                                                                                                                                                                                                                   |
| 3   | `projects` | Chapter 3 · set pieces / **Featured projects**                     | 3–4 cards, each with a board-blue thumbnail with chalk lines, a Caveat type label, title, one-line description, tech chips, and "Case study →" (opens `ProjectPanel`) and "GitHub" links.                                                                                                                                                                                                                                                                          |
| 4   | `cp`       | Chapter 4 · match fitness / **Competitive programming**            | Live stat cards: Codeforces (rating, rank, rating line chart), LeetCode (easy/medium/hard ring), chess is **not** here, GitHub heatmap. Each card has a "Live" dot and "updated Xh ago". Below: a contest results table styled like a judge (Contest, Rank, Solved, Δ rating in green/red), plus "favourite topics" chips.                                                                                                                                         |
| 5   | `journey`  | Chapter 5 · the route / **Journey**                                | A horizontal timeline (vertical on mobile) joined by a dashed chalk line. Education, experience, activities and volunteering cards, each with a year in Caveat, title, place and type tag.                                                                                                                                                                                                                                                                         |
| 6   | `moments`  | Chapter 6 · silverware / **Certificates, achievements and awards** | Subtitle (exact wording): _"It's not about the certificates themselves. It's about the moments, the memories, and the skills I gained along the way."_ 3–4 moment cards joined by a chalk line (see section 7). "See all moments →" opens `MomentsPanel`.                                                                                                                                                                                                          |
| 7   | `training` | Chapter 7 · beyond the code / **Training ground** (board band)     | 4 room cards (Football, Chess, Puzzles, Design and multimedia), each with an icon, a one-liner, a key stat and "Enter room →" (opens `RoomPanel`). Below: 3 latest-post mini cards.                                                                                                                                                                                                                                                                                |
| 8   | `contact`  | Chapter 8 · final whistle / **Let's work together**                | A split card. Left: "Open to internships, junior roles and freelance projects", plus email, GitHub, LinkedIn and Codeforces, each with a copy button, and below them the **CV preview card** (first-page thumbnail, "View CV" and "Download"). Right: a form (Name, Email, Message) and a gold "Send message" button.                                                                                                                                              |
| —   | —          | **Footer**                                                         | "© 2026 Your Name · Built with strategy" and social icons.                                                                                                                                                                                                                                                                                                                                                                                                         |

## 7. Key components

### Nav

- Sticky and board-blue. On the left, a circular "YN" monogram with a dashed gold ring, plus the name.
- **Chapter links at `xl` and wider** (D21), using the short wording: Who I am · Toolkit · Projects · Competitive ·
  Journey · Moments · Training · Contact. The chapter you are in is marked gold with `aria-current`. Eight links plus
  the brand and the controls need about 1200px, which is why they appear at `xl` rather than `lg`. They jump through
  `scrollToChapter`, not a plain anchor, so a deferred section mounts before the page scrolls.
- On the right: the theme toggle (a sun/moon "floodlight switch") and a gold **"View CV"** pill that opens the CV in the Document viewer, which has its own Download button. A small download icon button sits next to the pill for a direct download.
- **The menu button is shown below `xl`**, where the link row does not fit. It opens a full-screen board-blue menu
  with chalk decorations, listing all eight chapters with the fuller wording and marking the one you are currently
  in with `aria-current`. Focus is trapped while it's open, and Esc closes it.

### Moment card (achievements)

Fields come from `content/moments.ts`:

```ts
type Moment = {
  id: string;
  type: "Award" | "Achievement" | "Certificate" | "Competition" | "Activity" | "Volunteering";
  title: string;
  org: string;
  date: string; // ISO date
  photo: string; // photo of the moment itself
  certificate?: {
    // the full document, opened in the Document viewer
    file: string; // /certificates/xyz.pdf or .jpg/.png (full resolution)
    kind: "pdf" | "image";
    thumb: string; // small preview, shown as the tilted polaroid
  };
  credentialUrl?: string; // external verification link, if one exists
  moment: string; // short story
  memory: string; // one personal line, rendered in Caveat
  skills: string[]; // "Skills gained" chips
  featured?: boolean;
};
```

Layout: the moment photo comes first, with the certificate pinned in a corner as a polaroid rotated -6°. Below it come the type badge, title, org and date, then "The memory" in Caveat, then the skills chips.
**The polaroid is clickable.** Clicking it, or the "View certificate" button on the card, opens the full certificate in the Document viewer. The moment photo is clickable too and opens full size in the same viewer (image mode). On hover, the polaroid straightens to 0°, scales up slightly and shows a "View" label with a magnifier icon.
`MomentsPanel` adds filter chips by type, a "Filter by skill" dropdown, one large featured moment, the full timeline, and a "Skills I collected along the way" chip cloud sized by frequency.

### Project panel ("match report")

Built from `content/projects/*.mdx` with this frontmatter: `title, slug, type, summary, stack[], role, timeline, team, demoUrl, repoUrl, cover, gallery[], results[{label,value}]`.
Sections: a header with a device mockup, a scoreboard facts row, then **The problem** (kick-off), **The game plan** (approach, with a chalk-arrow flowchart), **Key plays** (3 features), **Result** (stat tiles), **What I learned**, a gallery, and finally "Next project →".

### Room panel (hobbies)

All rooms share one layout: a hero, key stats, a featured block, a posts grid and "Other rooms". Each room has its own twist:

- **Football:** chalk pitch hero, a "formation board" with player dots and arrows, and a stats-app look (match ratings, xG bars). Posts are tagged Match analysis, Stats or Opinion.
- **Chess:** a blue/white checkered corner pattern, knight icon, rating badges (lichess/chess.com live stats go **here**), and favourite games.
- **Puzzles:** a sudoku-grid pattern, puzzle-piece shapes, and best solve times.
- **Design and multimedia:** a masonry gallery of posters, UI shots, edits and motion pieces, with a lightbox.

### Document viewer (`/components/ui/DocumentViewer.tsx`)

One viewer for the CV, certificates, moment photos and gallery images.

- **Opens as a large modal dialog** over the page: at most 1100px wide and 90vh tall on desktop, full screen on mobile. The backdrop is a dimmed navy.
- **Header bar:** the document title, plus type and date (e.g. "Certificate · Cloud fundamentals · 2025"), then the action buttons:
  - **Download** (gold), which downloads the original file
  - **Open in new tab**, which opens the raw file so the browser's own viewer can be used
  - **Verify credential ↗**, shown only when `credentialUrl` exists
  - **Close** (also closes with Esc or a click on the backdrop)
- **PDF mode** (CV and PDF certificates): rendered with **`react-pdf` (pdf.js)**, because native `<iframe>` PDFs are unreliable on phones (iOS shows only the first page, and Android often doesn't render them inline). Shows all pages scrolling vertically, a page counter ("2 / 3"), zoom in/out and fit-to-width. The pdf.js worker is loaded only when the viewer first opens.
- **Image mode** (image certificates, moment photos, design gallery): full-resolution image with pinch and scroll zoom, double-click or double-tap to zoom, and drag to pan.
- **Gallery navigation:** when opened from the Moments section or a gallery, previous/next arrows and the ← / → keys move to the neighbouring certificate or image. A strip of small thumbnails runs along the bottom on desktop, and you swipe on mobile.
- **Deep links:** `#cv` opens the CV, `#cert-{momentId}` opens that certificate and `#photo-{momentId}` opens that moment's photo. Closing the viewer removes the hash.
- **Loading state:** a document-shaped skeleton in `--tint` with a spinner. **Error state:** "This file couldn't load. Download it instead." with the Download button.
- **Accessibility:** a proper dialog that traps focus, returns focus to whatever opened it, and labels every button. Images use the document title as alt text.

**Where documents open from:**

| Trigger                                                                      | Opens                                                        |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Nav "View CV" pill, Contact "View CV" button, Moments panel header           | CV (PDF mode)                                                |
| Small download icon next to "View CV", and the Download button in the viewer | Direct download of the CV PDF                                |
| Moment card polaroid or "View certificate"                                   | That certificate, with prev/next through all certificates    |
| Moment photo                                                                 | Full-size photo, with prev/next through that moment's photos |
| Project gallery and Design room gallery                                      | Image mode, with prev/next                                   |

**CV section addition:** the Contact chapter and the Moments panel header show a **CV preview card**: the first page of the CV as a thumbnail, labelled "Curriculum vitae · updated {month year}", with "View CV" (opens the viewer) and "Download" buttons. Its data lives in `content/profile.ts`: `cv: { file: "/cv/YourName-CV.pdf", thumb: "/cv/cv-thumb.webp", updated: "2026-10" }`.

**Files:** keep originals in `/public/cv/` and `/public/certificates/`. For every document, add a small WebP thumbnail (at most 400px wide) for the polaroid or preview card. The full file loads **only when the viewer opens**.

### Chalk system (`/components/chalk`)

- All chalk shapes are inline SVG with `stroke="var(--chalk)"`, `stroke-linecap="round"` and a dashed `stroke-dasharray`.
- `ChapterConnector`: the **big play between chapters** (D16). It fills the gap between two sections, roughly half a
  viewport tall, and is driven entirely by scroll position through that gap: it fades in, the dashed route draws
  itself toward the next chapter with a gold ball running along the head of the line, the arrowhead and the numbered
  destination station land at the end, labelled "up next" as a small Caveat note above the chapter name set at H2,
  positioned beside the station itself, then the whole thing fades out as the next
  chapter takes the screen. It animates `pathLength` from 0 to 1 using `useScroll` on its own container.
- **The legs are one road, not seven animations** (D17). Every leg carries the station it comes **from** as well as
  the one it goes **to**, so the numbers read 1 to 2, 2 to 3, 3 to 4 down the page. Consecutive legs alternate
  direction, so a leg ending on the right is followed by one starting on the right at the same horizontal position,
  and dashed stubs run off the top and bottom edges on exactly those positions, so the road looks like it passes
  behind the section rather than stopping and restarting. The station you came from is already filled gold, because
  you have been there.
- **Chalk colour depends on the background.** `--chalk` is white at low opacity and only reads on the dark board
  bands. Anything drawn on the page background must use `--line` for the route and `--gold` for the travelled part,
  or it will be invisible in light mode.
- Keep the decoration light: at most 3–4 chalk elements per viewport. Remove some if a section feels busy.

## 8. Lazy loading strategy

1. **Hero and Nav** load eagerly. The hero photo uses `next/image` with `priority`.
2. **Every section below the hero** is wrapped in `<LazySection id=... minHeight=...>`. That component:
   - always renders the section's `id` wrapper immediately, so anchors work whatever the content is doing;
   - uses an `IntersectionObserver` with `rootMargin: "400px 0px"` and calls `onVisible` once, shortly before the
     section enters view. That is the signal for expensive work such as fetching live stats;
   - holds the content behind a **skeleton** of the same `minHeight` only when `defer` is set.
   **Deferring is opt-in, not the default (D20).** A chapter built from server components already has its markup in
   the payload and ships no client JavaScript, so gating it saves nothing and only takes the content out of the
   crawlable DOM and the no-JavaScript experience, which fights section 14. Measured on the production build: with
   the gate on, none of the eight chapters' text appeared in the rendered markup, only inside the inlined payload
   script. Use `defer` for sections that genuinely cost client JavaScript, such as the charts in chapter 4.
   `next/dynamic` belongs on **client** components, where it actually splits a chunk.
3. **Anchor jumps:** when the user clicks a nav link to a section that hasn't loaded yet, preload it, then scroll to its anchor after mount.
4. **Panels** (project, room, moments) **and the Document viewer** (including `react-pdf` and its worker) are dynamically imported **on first open**. Prefetch them on hover or focus of their trigger. Thumbnails load lazily, and full PDFs and full-resolution images are fetched only when the viewer opens.
5. **Images:** use `next/image` everywhere with `loading="lazy"` (the default), explicit `sizes`, and blur placeholders. Moment photos and gallery images must be AVIF/WebP and at most 1600px wide.
6. **Live stats:** fetch only when `#cp` (or a room panel) becomes visible. Show skeleton cards until then.
7. **Heavy libraries** (charts, lightbox) are imported only inside the components that use them.

## 9. Motion

- **Section reveal:** fade and translate 16px upward over 0.5s, once, when the section enters view. Content must already be readable at rest. Never leave anything at `opacity: 0` if JavaScript fails.
  - The one exception is the scroll-driven `ChapterConnector`, whose whole point is to appear and disappear. It is
    `aria-hidden`, carries no information that is not in the heading right after it, and renders at `opacity: 0`
    before its gap is reached. Without JavaScript it simply never appears, and no content is lost.
- **Hero load sequence (one orchestrated moment):** the photo ring draws in, then the name, title and tagline appear in a stagger, then the chalk arrows draw. Total length 1.2s or less.
- **Chalk connectors** are scroll-linked (see section 7).
- **Cards:** on hover they lift 3px, the border turns gold and a small chalk arrow appears beside "Case study →".
- **Chapter menu:** the chapter you are currently in is marked gold, from `useActiveChapter`.
- **Theme toggle:** a short "floodlight" fade between themes, 200ms.
- **`prefers-reduced-motion`:** turn off scroll-linked drawing and reveals, show the final states, and keep only simple opacity hovers.

## 10. Theme (light and dark)

- Use `next-themes` with `attribute="class"`, `defaultTheme="system"` and `enableSystem`. The user's choice is saved to localStorage by the library.
- All colors come from the tokens in section 5. Check every component in **both** modes before calling it done.
- Images with transparency must be readable on both backgrounds.

## 11. Live stats

All stats go through `GET /api/stats/[platform]`, with server-side fetch, normalized output and caching (`revalidate: 3600`, `Cache-Control: s-maxage=3600, stale-while-revalidate=86400`). Usernames live in `content/platforms.ts`.

| Platform   | Source                                                                                        | Notes                                                                                                   |
| ---------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Codeforces | Official API: `https://codeforces.com/api/user.info?handles={h}` and `user.rating?handle={h}` | Rating, max rating, rank, rating history for the chart and the contest table                            |
| LeetCode   | `https://leetcode.com/graphql` (**unofficial**)                                               | Solved by difficulty. Server-side only, because the browser blocks it (CORS). Can break without notice. |
| lichess    | `https://lichess.org/api/user/{username}`                                                     | Ratings for rapid, blitz, bullet and puzzles. Shown in the Chess room.                                  |
| chess.com  | `https://api.chess.com/pub/player/{username}/stats`                                           | Optional alternative to lichess. Chess room.                                                            |
| GitHub     | GraphQL API with a token in `GITHUB_TOKEN` (env)                                              | Contribution calendar for the heatmap, plus repo count                                                  |

Normalized type:

```ts
type PlatformStats = {
  platform: string;
  handle: string;
  rating?: number;
  maxRating?: number;
  rank?: string;
  solved?: { total: number; easy?: number; medium?: number; hard?: number };
  history?: { date: string; rating: number; contest?: string; rank?: number; delta?: number }[];
  updatedAt: string;
  ok: boolean;
};
```

**Fallbacks:** if a call fails, return the last cached value with `ok: false`. The card then shows "last updated …" instead of "Live". If nothing is cached, fall back to static values in `content/platforms.ts`. Never show an error or a blank card to visitors.

## 12. Content rules

- All text and data live in `/content`. Components don't contain copy, except UI labels.
- **Collections the owner keeps adding to** (moments, projects, posts, journey, skills, profile) live in
  `/content/data/*.json` and are added through the studio (section 19). The matching `/content/*.ts`
  file owns the type and re-exports the JSON, so a component and the studio can never disagree about a
  shape. Hand-editing the JSON is still allowed; both paths validate against the same schema.
- Use sentence case for buttons and labels. Copy is short, warm and first-person ("I build…").
- Use placeholder content until the owner supplies the real thing, and mark it with a `// TODO(content)` comment.
- These texts are fixed and must stay exactly as written:
  - Title: "Software Developer & Competitive Programmer"
  - Moments subtitle: "It's not about the certificates themselves. It's about the moments, the memories, and the skills I gained along the way."

## 13. Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `section` with `aria-labelledby`, `footer`).
- Visible focus rings (gold, 2px offset). Everything must be usable with the keyboard, including the progress bar, panels and filters.
- Panels are proper dialogs: they trap focus, close with Esc, and return focus to their trigger.
- Contrast: WCAG AA in both themes. Gold is never used for text on white.
- Decorative chalk SVGs get `aria-hidden="true"`. Charts have a text summary.
- Every image has meaningful `alt` text. The photo's alt text is "Portrait of Your Name".

## 14. Performance and SEO targets

- Lighthouse Performance 90 or higher on mobile. LCP under 2.5s, CLS under 0.05.
- Initial JS (hero and nav) at most about 120 KB gzipped. Everything else is lazy.
- Metadata: title "Your Name · Software Developer & Competitive Programmer", description, Open Graph image (the hero on a board background), favicon from the YN monogram.
- JSON-LD `Person` schema with `sameAs` links.
- `sitemap.xml` and `robots.txt`. Hash-based panels are client-only, which is fine for a single page.

## 15. Design references (Google Stitch mockups)

The Stitch mockups are the **visual reference**. This file is the **rulebook**.

```
/mockups                         # ← THE MOCKUPS FOLDER (Google Stitch designs)
  01-home-desktop-light.png      01-home-desktop-dark.png
  01-home-mobile-light.png       01-home-mobile-dark.png
  02-project-panel-*.png         03-training-ground-*.png
  04-hobby-room-*.png            05-moments-*.png
  /code                          # HTML/CSS exported from Stitch (reference only)
  notes.md                         # owner's notes on what to keep or change from each mockup
```

Rules:

- Before building a section, **look at its mockup** in `/mockups` (desktop and mobile, light and dark), then build it with this project's components and tokens.
- Match the layout, spacing and hierarchy of the mockups. **When a mockup and this file disagree, this file wins** (colors, fonts, wording, decisions D1–D13). Mention the difference in your reply.
- Code in `/mockups/code` is for reference only. **Never copy it into the app as-is.** Rebuild it with Tailwind tokens and the shared components.
- Mockups show separate pages, but the build is **one long page with panels** (D1, D2). Treat each Stitch "screen" as a section or panel.
- Exclude `/mockups` from the build (it's outside `/app` and `/public`, so it won't ship).

## 16. Commands

```
pnpm dev        # local dev (also serves the content studio at /studio)
pnpm build      # production build
pnpm lint       # eslint
pnpm typecheck  # tsc --noEmit
pnpm studio     # pnpm dev, then open http://localhost:3000/studio
```

`dev` and `build` first run `scripts/copy-pdfjs-assets.mjs`, which copies the pdf.js worker and
standard fonts into `/public/pdfjs`. That folder is generated, not committed.

Before finishing any task, run `pnpm lint && pnpm typecheck && pnpm build`. Then check the change at 390px and 1440px, in light and dark.

## 17. Do and don't

**Do**

- Reuse `SectionHeader`, `Card`, `Chip`, `Button`, `StatTile` and the chalk components.
- Keep every section independent and lazy, with its own skeleton.
- Keep the chalk decorations subtle, and keep programming the hero of the story.
- Add a certificate, project, post or timeline entry through `/studio` (section 19), then commit the
  JSON and the uploaded files it wrote.

**Don't**

- Add new routes for main content (D1).
- Hard-code colors, or use colors outside the palette.
- Use real club logos, crests, player photos or game-branded card designs (D12).
- Fetch third-party APIs from the browser.
- Add heavy 3D libraries or autoplaying video.
- Expose the studio or its API routes in production, or give them any way to write outside
  `/content/data` and the `/public` upload folders (section 19).

## 18. Open questions (ask the owner)

- Real name, handles and photo, plus the CV PDF.
- Which email service the contact form should use (Resend or Formspree)?
- lichess, chess.com, or both?
- Is there an AtCoder or CodeChef account to add to the competitive programming chapter?
- Will the owner have a custom domain?

## 19. Content studio (`/studio`)

Adding a certificate, a post or a project must never mean editing code (D23). `/studio` is a local
authoring page: a form for every collection the owner keeps adding to, writing straight into
`/content/data/*.json` and `/public`.

### How it works

1. **Data:** each editable collection is a JSON file in `/content/data`. The typed module in
   `/content` imports it and exports the same type it always did, so no component changes.
2. **One schema:** `lib/studio/schema.ts` describes every collection and every field (kind, label,
   help text, required, options). The form renders from it and the API validates against it, so a new
   field is added in exactly one place.
3. **Saving:** the form posts the whole collection to `PUT /api/studio/collection/{name}`, which
   validates it, then rewrites the JSON file with two-space indent and a trailing newline so the diff
   stays readable. `GET` reads it back.
4. **Uploads:** `POST /api/studio/upload` takes one file plus a target (`certificate`,
   `moment-photo`, `project-cover`, `profile-photo`, `cv`), writes it into the matching `/public`
   folder under a slugified name, and returns the public path to put in the field. It accepts only
   PDF, PNG, JPEG, WebP and AVIF, and nothing over 12 MB.
5. **Development only.** The page and both routes answer **404** unless `NODE_ENV === "development"`.
   Vercel's filesystem is read-only at runtime, so a hosted studio could not save anyway, and an open
   editor on a public site would be a liability. Production serves the committed JSON as before.
6. **Commit it.** The studio edits files in the repository, not a database. After a save it shows the
   `git add` and `git commit` lines for the files it touched, because nothing is live until they are
   pushed.

### Collections

| Collection | File                         | What it is                                            |
| ---------- | ---------------------------- | ----------------------------------------------------- |
| `moments`  | `content/data/moments.json`  | Certificates, awards, competitions, volunteering (§7) |
| `projects` | `content/data/projects.json` | The project cards; the case study body stays in MDX   |
| `posts`    | `content/data/posts.json`    | Hobby room posts                                      |
| `journey`  | `content/data/journey.json`  | Education, experience, activities, volunteering       |
| `skills`   | `content/data/skills.json`   | The four toolkit cards and their chips                |
| `profile`  | `content/data/profile.json`  | Name, tagline, about, socials, CV (a single record)   |

The fixed texts in section 12 are **not** editable in the studio: the title and the moments subtitle
stay in code, so they cannot be reworded by accident.

### Rules

- The studio is a tool, not a chapter: it is outside D1's one long page, it is `noindex`, and nothing
  on the site links to it.
- It uses the same tokens and shared components as the portfolio. No hard-coded colors.
- Keyboard usable, with every label, help text and validation message tied to its field.
- Every write is restricted to `/content/data` and the `/public` upload folders. Paths are resolved
  and checked against those roots, so a crafted file name cannot escape them.
- The API refuses a save that would leave a required field empty, and the form says which field.

## 20. Decision log

| Date       | Decision                                                                                                                                                                            |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-10-25 | Chose "The Strategist" (tactics board) concept over Matchday, Opening → Endgame and Problem Set.                                                                                    |
| 2026-10-25 | Real photo in a circle with chalk notes, no avatar.                                                                                                                                 |
| 2026-10-25 | Enhancements: animated chalk play-lines, live platform stats, themed hobby rooms.                                                                                                   |
| 2026-10-25 | Title set to "Software Developer & Competitive Programmer"; CP promoted to its own chapter.                                                                                         |
| 2026-10-25 | Achievements reframed as "Moments that shaped me" (moments, memories, skills gained).                                                                                               |
| 2026-10-25 | Build as one long page with lazy loading; detail views as overlay panels instead of routes.                                                                                         |
| 2026-10-25 | CV and certificates open full size in a built-in Document viewer (PDF via react-pdf, images with zoom), with download, open-in-new-tab and prev/next; thumbnails are only previews. |
| 2026-10-25 | Stitch mockups live in `/mockups` as visual reference; CLAUDE.md wins on conflicts; exported Stitch code is reference only.                                                         |
| 2026-10-25 | D14: the chapter progress bar becomes a **route map** (dashed chalk route with numbered stations), and the top nav drops its chapter links. Two sticky bars listing the same eight chapters read as two navbars. Supersedes the nav links bullet in section 7 and the progress bar row in section 6. |
| 2026-10-25 | D15: the route map turns **vertical**, pinned down the left edge at `xl` and wider, and the scroll-linked `ChapterConnector` is added between chapters. A horizontal bar under the nav still read as a second navbar however it was styled; a route running down the page reads as a map of the journey instead. Supersedes D14's horizontal layout. |
| 2026-10-25 | D16: the `ChapterConnector` becomes the **main between-chapter moment**, about half a viewport tall, with a gold ball travelling the route, a numbered destination station and an "up next" note, fading in and out as you pass. The first version was a small 120px arrow drawn in `--chalk`, which is white at low opacity and therefore invisible on the light page background. |
| 2026-10-25 | D17: the legs are tied into **one continuous road**. Each leg is labelled from-station and to-station, consecutive legs alternate direction so each starts where the last ended, and dashed stubs run off the top and bottom edges at those same positions. Separately animated legs read as unrelated set pieces; this makes scrolling feel like being guided along a route. |
| 2026-10-25 | D18: the vertical route map's stations show **numbers only**. The name pill that popped out beside the active station cut across the page content. The name stays in each link's accessible name, and the road between chapters already names every destination in full. |
| 2026-10-25 | D19: the vertical route map is **removed entirely** and `ProgressBar.tsx` deleted. The road between chapters already carries the sense of place, and a permanent rail of small circles beside the content competed with it. Chapter jumping moves to the nav's full-screen menu, now available at every width and marking the current chapter. Supersedes D5's rail, D14, D15 and D18. |
| 2026-10-25 | D20: **section deferral becomes opt-in.** Holding every chapter behind a skeleton was measured to save nothing, because chapters are server components whose markup is already in the payload and which ship no client JavaScript; it only removed all eight chapters from the crawlable DOM. Removing the gate also made the prerendered page smaller, 59,131 bytes against 64,882. Lazy loading now means images, live data and heavy client libraries. Revises D3 and section 8. |
| 2026-10-25 | D21: the nav gets **direct chapter links back** at `xl` and wider. D14 removed them because they duplicated a second sticky bar, but D19 then removed that bar, leaving the menu as the only way to reach a chapter and every jump two clicks away. With nothing else competing, a single link row is the shortest path. |
| 2026-10-25 | D22: the moments panel's hash becomes **`#moments-all`**. D2 gave it `#moments`, but section 6 gives the moments *chapter* the id `moments`, so a single `#moments` would scroll to the chapter and open the panel at once. Also added `#photo-{momentId}` for a moment's photo, which D13 described but never named. |
| 2026-10-27 | D23: a **content studio** at `/studio`. Adding a certificate or a post meant editing a TypeScript array, which is the one job the owner should never need a code editor for. The owner-editable collections move to `/content/data/*.json`, still typed by their `/content/*.ts` module, and the studio plus its two API routes exist in development only, because Vercel's filesystem is read-only at runtime and a hosted editor would need authentication it has no reason to carry. |
| 2026-10-27 | The document viewer loads the pdf.js worker and standard fonts from `/public/pdfjs`, copied in by `scripts/copy-pdfjs-assets.mjs` on `dev` and `build`, rather than relying on the bundler to emit a worker URL from `import.meta.url`. A copied file is one hop that either exists or 404s, and it behaves the same in dev and in production. |
