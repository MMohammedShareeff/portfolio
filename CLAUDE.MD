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
| D23 | Content studio          | **Owner-editable content is added through `/studio`, not by editing code** (section 19). Moments, projects, posts, journey entries, skills and the profile are edited there, never by hand. It began as a development-only editor writing `/content/data/*.json`; **D27 deploys it** behind sign-in, writing to the database, and those files become the seed and the offline fallback. |
| D24 | Hosting and address     | **Vercel Hobby** (free, personal, non-commercial) on the **`*.vercel.app` subdomain**. No custom domain, so no DNS, no registrar and nothing to renew: the site costs nothing to run, for as long as it runs. The project name is the address, so it is chosen to read well on a CV (section 20). A custom domain can be added later without touching anything but one env var. |
| D25 | Database                | **Neon Postgres** (free tier) with **Drizzle**, because the deployed studio writes content and Vercel's filesystem is read-only at runtime (D27). The database holds the collections the studio manages; uploaded files go to **Vercel Blob** and the database keeps their URLs. Nothing else is stored: no contact messages, no analytics, no visitor data (D26). |
| D26 | Contact                 | **No message form.** The contact chapter is the availability line, the email address and the profile links (GitHub, Codeforces, LinkedIn), each with a copy button, plus the CV card. Mail arrives in a real inbox rather than through the site, so there is nothing to spam, rate-limit, store or leak. Supersedes the form in section 6, chapter 8. |
| D27 | Hosted studio           | The studio is **deployed**, behind sign-in restricted to one address (`ADMIN_EMAIL`), and writes to Neon rather than to files. So a project, certificate, post, tag or toolkit card can be added from any device, and is live immediately with no redeploy. The local file-based studio stays for development (section 19). |
| D28 | Email sending           | **Resend** if and when something has to send mail. With no contact form (D26) nothing does yet; the first use will be the admin sign-in code, if that is chosen over Google sign-in. No key is needed until then. |
| D29 | Case studies            | **A case study is fields, not an MDX file.** The problem, the plan's steps, the key plays, the results and what was learned are all part of the `projects` collection, so a whole case study is written in the studio. Per-project MDX is retired: the studio can write JSON but cannot create a source file, and on Vercel it cannot write files at all (D25, D27), so an MDX case study could never be added without a commit, which is what D23 rules out. |
| D30 | Live stats in the UI    | **The numbers refresh in place; there is no skeleton over them.** A chapter is server-rendered with the last known numbers, so replacing them with grey blocks while a fetch runs would hide readable content, shift the layout and show less than it replaced. The loading state is the freshness line ("Checking…"), and `source` on each response decides what the card then claims: "Live · updated 2h ago", "Last updated 2h ago" or "Static sample data". Revises section 8 point 6. |
| D31 | Section reveal          | **Scroll-linked CSS, not a one-shot.** `.reveal` in `globals.css`, applied by `LazySection`, animates the same 16px rise the hero uses, driven by a view timeline. Firing exactly once would need an `IntersectionObserver` setting `opacity: 0` on eight chapters of real content from a client component, which section 9 forbids. Unsupported browsers show every chapter at rest. The card hover is one class, `.card-lift`, shared by all four kinds of card. |
| D32 | Hand-entered stats      | **A number with no API is typed in the studio, never scraped or invented.** CSES has no public API, only an HTML profile page, so its solved count is a studio field the owner updates, shown beside a link to the profile and marked as hand-entered rather than live. Scraping would break silently the first time CSES changed its markup; a hand-entered number is honest about what it is, and section 11's rule is only that nothing is *made up*, not that everything is fetched. **Built in T-077** as the `stats` collection, so AtCoder or CodeChef can join without an adapter and without a commit. A platform appears **once**: as a card carrying "entered by hand" where the freshness line sits on a fetched card, or, while its value is still empty, as a plain profile pill. An empty value renders **no card**, which is how this shipped without inventing a figure. |
| D33 | Accent colours          | **A card's colour is a palette name, never a hex.** A toolkit card can carry an accent (`gold`, `board`, `navy`, `green`, `red`), chosen in the studio from a list and paired in code with a foreground measured in both themes. No colour picker and no new tokens: section 17 forbids colours outside the palette, and a hex field would put an unchecked colour on the page in two themes with no contrast guarantee. |
| D34 | Brand marks             | **A service's mark may use the service's colour, and only there.** GitHub, LinkedIn, Codeforces and the rest are recognised by colour before they are read, and a row of grey squares is not a row of links. The marks live in `components/icons/brand.tsx` with their colours, and they are only ever drawn **on a white tile**, which looks the same in both themes, so a mark can never be readable in one and invisible in the other. Two were darkened to clear 3:1 on white. Nothing else may use these colours: section 17's palette rule stands everywhere a mark is not involved. |
| D35 | Space between chapters  | **No connectors; a 2px progress line in the nav instead.** Seven `ChapterConnector` legs, each about half a viewport and mostly empty, added three and a half screens of nothing to a page whose job is to be read: whitespace should separate content, not replace it. The sense of place now comes from two things with no footprint — the reading-progress line on the nav's bottom edge, and each chapter's own motif (D31, T-093). `ChapterConnector.tsx` and its lazy wrapper stay on disk, unused, at the owner's request. A vertical rail was **not** re-added: D19 removed one for competing with the content, and a 2px line cannot compete because it has no height. |

## 3. Tech stack

| Area      | Choice                                                                                     | Why                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Framework | **Next.js (App Router) + TypeScript**                                                      | Image optimization, code splitting with `next/dynamic`, and server route handlers for the stats proxy |
| Styling   | **Tailwind CSS**, with CSS variables for design tokens                                     | Tokens switch between light and dark with one class                                                   |
| Animation | **Framer Motion** (`motion`, `useScroll`, `useInView`)                                     | Scroll-linked chalk lines and section reveals                                                         |
| Theme     | `next-themes` (class strategy on `<html>`)                                                 | No flash of the wrong theme on load                                                                   |
| Icons     | `lucide-react` + `components/icons/brand.tsx` for the marks it lacks                       | lucide v1 dropped every brand icon, so GitHub and LinkedIn are hand-drawn there, with the knight and the football this row always planned |
| Charts    | Lightweight custom SVG, or `recharts` loaded only inside the stats chapter                 | Keeps the main bundle small                                                                           |
| Forms     | **None.** Contact is an email address and copyable links (D26)                             | Nothing to validate, rate-limit or store, and mail lands in a real inbox                              |
| Hosting   | **Vercel Hobby**, `*.vercel.app` subdomain (D24)                                           | Free serverless functions, edge cache, TLS and a preview deployment per branch                        |
| Database  | **Neon Postgres** (free) + **Drizzle** (D25)                                               | The deployed studio has to write somewhere, and Vercel's filesystem is read-only at runtime           |
| Uploads   | **Vercel Blob** (free tier), URLs kept in the database                                     | Postgres is for rows, not files; blob storage is what a certificate PDF belongs in                    |
| Auth      | **Auth.js** with Google sign-in, restricted to `ADMIN_EMAIL` (D27)                         | One owner, one address; no user table and no password to lose                                         |
| Email     | **Resend** when something needs to send (D28)                                              | Free tier, one API call. Unused until the admin sign-in code needs it                                 |
| Content   | Typed TS/JSON files in `/content` (D29: no per-project MDX)                                | Owner can add a project, a case study or a post in the studio, with no commit                          |

Package manager: **pnpm**. Node version: LTS.

## 4. Folder structure

```
/app
  layout.tsx            # fonts, ThemeProvider, metadata
  page.tsx              # the one long page: composes all sections in order
  studio/page.tsx       # the content studio (section 19). Signed-in owner only, 404 otherwise.
  api/stats/[platform]/route.ts   # cached stats proxy
  api/studio/collection/[name]/route.ts   # read and write a content collection
  api/studio/upload/route.ts              # store an uploaded file
  api/auth/[...nextauth]/route.ts         # Auth.js: Google sign-in for the studio (D27)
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
  profile.ts  skills.ts  projects.ts  journey.ts  moments.ts  rooms/*.ts  posts.ts  platforms.ts
  data/*.json           # what the studio writes; the files above import it and own its type
/lib
  stats/index.ts      # the fallback chain: live -> last good -> static
  stats/codeforces.ts  leetcode.ts  chess.ts  github.ts  usable.ts  types.ts
  studio/schema.ts  studio/validate.ts  studio/files.ts
  db/schema.ts        # Drizzle tables, one per studio collection (D25)
  db/client.ts        # the Neon connection, server only
  content/read.ts     # what the page reads: database first, JSON seed as the fallback
  auth.ts             # Auth.js config: Google, one allowed address
  documents.ts  useLazySection.ts  useActiveChapter.ts  useDialog.ts
/drizzle              # generated migrations, committed
/scripts
  copy-pdfjs-assets.mjs # copies the pdf.js worker and fonts into /public/pdfjs
/public
  images/ (photo, project screenshots, moment photos, certificates)
  cv/Mohammed-Shareef-CV.pdf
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
| `--page`    | `#E4ECF7`               | `#06142A`               | Page background                                                 |
| `--surface` | `#FBFDFF`               | `#0E2547`               | Cards, panels                                                   |
| `--border`  | `#CBDCEF`               | `#1D3C68`               | Card borders, dividers                                          |
| `--board`   | `#1B4F95`               | `#0F3466`               | Tactics-board bands: hero, nav, training ground                 |
| `--navy`    | `#0B2545`               | `#081D38`               | Deepest blue, used for contrast blocks                          |
| `--ink`     | `#0B2545`               | `#E9F2FF`               | Primary text                                                    |
| `--muted`   | `#4D6588`               | `#9BB5D8`               | Secondary text                                                  |
| `--tint`    | `#D8E5F4`               | `#12305A`               | Chips, icon tiles, skeletons                                    |
| `--gold`    | `#FFC93C`               | `#FFC93C`               | Primary buttons, highlights, active state, photo ring, trophies |
| `--on-gold` | `#3A2A00`               | `#3A2A00`               | Text on gold                                                    |
| `--chalk`   | `rgba(255,255,255,.28)` | `rgba(220,235,255,.18)` | Chalk lines on board areas                                      |
| `--success` | `#177650`               | `#3FD09A`               | Rating gains, "Accepted"                                        |
| `--danger`  | `#C52B2B`               | `#FF7A7A`               | Rating losses                                                   |

Rules:

- **A card has to be a different colour from the page, and that is measured** (T-161, retuned in
  T-162). The light page began at `#F4F8FD` against a `#FFFFFF` surface — a contrast of **1.066**,
  which is not a colour difference anyone can see, so nothing read as a card and the whole page
  looked like one flat sheet with hairlines drawn on it. Dark mode measured **1.204** for the same
  pair, which is why only the light half was ever complained about.
- **There is no pure white in the light palette** (T-162). `#FFFFFF` was the one colour on a
  blue-themed site that came from nowhere in it, so `--surface` is `#FBFDFF`, a blue that reads as
  white. A tinted surface spends separation, so `--page` went a step deeper to `#E4ECF7` to pay for
  it: the pair measures **1.190**, better than before and level with dark. `--surface` against pure
  `#FFFFFF` is **1.020**, which matters because D34's brand tiles are literally `bg-white` — at that
  distance they read as the same white rather than as a mistake.

  | measured, light | | text on page | | text on surface | |
  | --- | --- | --- | --- | --- | --- |
  | page vs surface | 1.190 | ink | 12.68 | ink | 15.09 |
  | tint vs page | 1.073 | muted | 4.99 | muted | 5.83 |
  | line on page | 1.174 | success | 4.71 | success | 5.50 |
  | line on surface | 1.371 | danger | 4.70 | danger | 5.49 |

- **`--tint` carries `--ink` and `--muted` only.** Success and danger measure **4.39** and **4.38**
  on it, under section 13's 4.5, and no tint can fix that while still separating from a tinted page:
  lighten it until dark green clears 4.5 and it stops being visible on the page at all (1.043). The
  constraint is recorded rather than designed around. The one component that broke it — a studio
  delete button with `hover:bg-tint` — now uses the underline section 13 already prescribes.
- **If `--page` or `--surface` changes again, re-measure every row of that table.**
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

**`text-*` is two utilities with one prefix**, a size and a colour, so `lib/cn.ts` has to tell
tailwind-merge which of this project's names are which (`extendTailwindMerge`). Without that it put
`text-ui` and `text-on-gold` in the same group and **deleted one of them**, which is how every gold
button lost its dark text and every chalk note lost its 22px. A new name in `@theme` goes into the
matching list in `lib/cn.ts` in the same change.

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
| 0   | `top`      | **Hero** (board band)                                              | Large photo in a **circle with a gold ring** (D7), cropped `object-top` so a portrait keeps its headroom, and a chalk "that's me!" note whose arrow points **at** the photo. Then the name, the title in gold, the tagline, a gold "View my projects" button and an outlined "Let's talk" button. **No "THE GAME PLAN" eyebrow and no interest pills** (T-154): the pills named the four rooms chapter 7 is made of and the tagline already lists the same four in a sentence. Background: the pitch markings only. **Loaded eagerly. This is the only section that isn't lazy.** |
| 1   | `about`    | Chapter 1 · kick-off / **Who I am**                                | **The about paragraphs, and nothing else** (T-154). The four headline numbers are gone: they summarised what the page proves properly further down — the project count is chapter 3, the solved count and the rating are chapter 4's live cards with their own freshness lines, the awards count is chapter 6 — so here they were only a second, staler copy. `content/stats.ts` and `HeadlineStats.tsx` went with them, which leaves this chapter server-rendered prose with no client JavaScript. |
| 2   | `toolkit`  | Chapter 2 · the squad / **My toolkit**                             | 4 cards (Languages, Frameworks, Data and tools, Design), each with an icon tile and skill chips.                                                                                                                                                                                                                                                                                                                                                                   |
| 3   | `projects` | Chapter 3 · set pieces / **Featured projects** | 3–4 cards, each with a board-blue thumbnail with chalk lines, a Caveat type label, title, one-line description, tech chips, and "Case study →" (opens `ProjectPanel`) and "GitHub" links. Below them, **GitHub activity**: the account, the public repository count and the contribution heatmap when a real calendar exists (T-140). |
| 4   | `cp`       | Chapter 4 · match fitness / **Problem solving and competitive programming** | Live stat cards: Codeforces (rating, rank, rating line chart), LeetCode (easy/medium/hard ring) and the Problem-Solving repository. Chess is **not** here, and the GitHub heatmap moved to chapter 3 (T-140). Each card carries its own freshness line. Below: the profile links as pills, then a contest results table styled like a judge (Contest, Rank, Solved, Rating, Δ rating), merging both judges and showing the last 8 contests. **No "favourite topics" chips** (T-153): they were six words of placeholder nobody can verify, in the one chapter where every other figure is fetched. Beside the fetched cards sit any **hand-entered stats** (D32, T-077), in the same shape but saying "entered by hand" where the others carry a freshness line.                                                                                                                                         |
| 5   | `journey`  | Chapter 5 · the route / **Journey**                                | A horizontal timeline (vertical on mobile) joined by a dashed chalk line. Education, experience, activities and volunteering cards, each with a year in Caveat, title, place and type tag.                                                                                                                                                                                                                                                                         |
| 6   | `moments`  | Chapter 6 · silverware / **Certificates, achievements and awards** | Subtitle (exact wording): _"It's not about the certificates themselves. It's about the moments, the memories, and the skills I gained along the way."_ 3–4 moment cards joined by a chalk line (see section 7). "See all moments →" opens `MomentsPanel`.                                                                                                                                                                                                          |
| 7   | `training` | Chapter 7 · beyond the code / **Off the pitch** (board band) | 4 room cards (Football, Chess, Puzzles, Design and multimedia), each with an icon that is the thing itself — a ball, a knight — a one-liner, a key stat and "Enter room →" (opens `RoomPanel`). Below: 3 latest-post mini cards. Renamed from "Training ground" (T-145): a training ground is still the workplace, and this chapter is about what happens away from it. |
| 8   | `contact`  | Chapter 8 · final whistle / **Let's work together** | A split card, **no message form** (D26). Left: "Open to internships, junior roles and freelance projects", then **the one list of links** — email, GitHub, LinkedIn and Codeforces, each with its own icon and a copy button — and below them the **CV preview card** (first-page thumbnail, "View CV" and "Download"). Right: only what the left cannot do, which is write the mail: a gold "Email me" button opening a `mailto:` with the subject filled in, and a chalk note. **The links are not repeated there** (T-140): the same four links twice on one screen is one way of reaching someone, said twice. |
| —   | —          | **Footer**                                                         | "© 2026 Your Name · Built with strategy" and social icons.                                                                                                                                                                                                                                                                                                                                                                                                         |

## 7. Key components

### Nav

- Sticky and board-blue. On the left, a circular "YN" monogram with a dashed gold ring, plus the name.
- **Chapter links at `xl` and wider** (D21), using the short wording: Who I am · Toolkit · Projects · Competitive ·
  Journey · Moments · Off the pitch · Contact. The chapter you are in is marked gold with `aria-current`. Eight links plus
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

Built from the **`projects` collection** (D29), whose fields are: `slug, title, type, summary,
stack[], role, timeline, team, demoUrl, repoUrl, cover, gallery[], results[{label,value}]`, plus the
case study itself: `problem[]`, `plan[{title,detail}]`, `plays[{title,detail}]` and `learned[]`.
There is no MDX file per project; the whole write-up is editable in the studio.

Sections, in order: a header with a device mockup (the cover in a board-blue browser frame, opening
in the viewer), a scoreboard facts row (role, when, team, type), then **The problem** (kick-off),
**The game plan** (the `plan` steps joined by play arrows, down the column on mobile and along the
row on desktop), **Key plays** (the three `plays`), **Result** (`results` as stat tiles), **What I
learned**, **Built with** (stack chips and the repository and demo links), a gallery that opens the
viewer in image mode, and finally "Next project →" pinned in the footer.

Each section carries a Caveat eyebrow in the same voice as the chapters: kick-off, the approach, the
features, the scoreline, after the whistle, the squad, the highlights.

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
  - **Full screen**, which puts the whole panel into the browser's full-screen mode — title,
    Download and Close travel with it (T-160). It is **not drawn at all** where
    `requestFullscreen` is unavailable, which is Safari on iPhone; a button that cannot work is
    worse than no button. Esc in full screen leaves full screen without closing the document.
  - **Close** (also closes with Esc or a click on the backdrop)
- **PDF mode** (CV and PDF certificates): rendered with **`react-pdf` (pdf.js)**, because native `<iframe>` PDFs are unreliable on phones (iOS shows only the first page, and Android often doesn't render them inline). Shows all pages scrolling vertically, a page counter ("2 / 3") and zoom in/out. **The percentage between the zoom buttons is the fit-to-width reset**, and it is rendered as a button *only while the zoom is not already at fit* (T-160), so there is never a control that does nothing when pressed, nor a greyed-out one sitting there on open. Zoom 1 is fit-to-width, because the page is sized from the scroller. The pdf.js worker is loaded only when the viewer first opens.
- **Image mode** (image certificates, moment photos, design gallery): full-resolution image with pinch and scroll zoom, double-click or double-tap to zoom, and drag to pan. Its percentage is a **reset** on the same rule as PDF mode (T-160): before that the only way back from a zoom was the double-click, which is a gesture rather than a control and is unreachable from a keyboard.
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

**CV section addition:** the Contact chapter and the Moments panel header show a **CV preview card**: the first page of the CV as a thumbnail, labelled "Curriculum vitae · updated {month year}", with "View CV" (opens the viewer) and "Download" buttons. Its data lives in `content/profile.ts`: `cv: { file: "/cv/Mohammed-Shareef-CV.pdf", thumb?: "/cv/cv-thumb.png", updated: "2026-10" }`. **The thumbnail is optional** (T-153): producing one is a separate job from exporting the PDF, and a stale thumbnail beside a new CV previews a document that no longer exists, so with no `thumb` the card shows a document tile (`components/ui/CvThumb.tsx`).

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
- **One background gesture per section, and it has to mean something** (T-154, the owner's standing
  instruction: *either representative of the section it is in, or removed altogether*). That gesture
  is the chapter's own `ChapterMotif`, which is drawn from what the chapter is about. Loose chalk
  shapes scattered behind content are not decoration, they are noise: the hero's floating X and O
  were markers for a play nobody was drawing, and the pitch markings behind **"Off the pitch"** were
  arguing with the heading above them. Both are gone. The hero keeps the pitch markings because the
  tactics board is the site's whole concept (D4), which is as representative as an opening gets.
  Chalk used *as content* — a project card's thumbnail, the football room's pitch — is not a
  background gesture and this rule does not touch it.
- **The rule was applied again in T-158**, to two motifs that failed it. Chapter 1's was a centre
  circle inside a boundary box — a **pitch**, behind the paragraph where the owner introduces
  himself — and chapter 2's was a formation of dots behind a chapter about languages and
  frameworks. They are now a **person with a signature** and a **toolbox**. The chapter's eyebrow
  may be a football pun ("kick-off", "the squad"); the drawing follows the **chapter**, not the pun.
- **The motif vocabulary is a line with a dot at each end** (T-159, the owner: *"the lines with
  dots at their ends are great — maybe use such a thing in the whole project if organised well"*).
  Four of the eight chapters now speak it where it means something: the **journey**'s road with its
  stations, the **problem solving** graph of five nodes and their edges, the **knight's move** in
  "Off the pitch", and the three dots in the **projects** window bar. The other four — the person,
  the toolbox, the trophy, the whistle — are outline shapes, because a toolbox made of nodes would
  be a puzzle rather than a toolbox. **"Organised well" is the condition, not the decoration**: the
  vocabulary goes where the chapter's own subject is made of connections, and nowhere else.
- **`PitchLines` has two variants** (T-158). `markings` is the faint halfway line and centre circle
  used as a gesture on the board bands; `pitch` is a whole pitch drawn **vertically**, for the one
  place where football is the subject. The orientation is not taste: the football room plots its
  formation with the keeper at the bottom, so a pitch with a vertical halfway line was a second
  pitch lying across the first at ninety degrees, which is exactly what it looked like. The
  stretched pitch is **straight lines and spots only** — `preserveAspectRatio="none"` squashes the
  drawing to its container, and a straight line survives that while a circle becomes a visibly
  wrong ellipse, so the centre circle is drawn only at the shape's own proportions.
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
4. **Panels** (project, room, moments) **and the Document viewer** (including `react-pdf` and its
   worker) are dynamically imported **on first open**. Prefetch them on hover or focus of their
   trigger. Thumbnails load lazily, and full PDFs and full-resolution images are fetched only when
   the viewer opens.
   **A chapter also warms the overlay it can open** (T-156): `LazySection` takes a `prefetch` list
   of overlay *names* — names rather than loaders, so `app/page.tsx` can stay a server component —
   and when the chapter comes within the same 400px and the browser is idle, that chunk starts
   downloading. Only the four chapters holding a trigger name one, so nothing downloads a panel it
   could not open, and `lib/idle.ts` declines outright on a metered or `2g` connection. Verified on
   the production build: no panel and no pdf.js code appears in the initial chunks.
5. **A long list loads in pages, not all at once** (T-156). `lib/useIncrementalList.ts` shows six
   and adds six, with an `IntersectionObserver` sentinel that loads the next page as the end of the
   current one approaches. **The "Load more" button is always rendered when there is more**, and the
   observer only presses it early: a sentinel alone would strand a keyboard or screen-reader user at
   item six. In use in the room panel's posts grid. The reset is keyed on the filter rather than on
   the array, because a filtered list is a new array every render and depending on it would reset
   the page count forever.
6. **Images:** use `next/image` everywhere with `loading="lazy"` (the default), explicit `sizes`,
   and **a `bg-tint` box behind every image** so the space is filled while it loads. Not
   `placeholder="blur"`: that needs a `blurDataURL`, and these sources are runtime paths from the
   content (and Blob URLs after D25), not static imports Next can analyse at build time, so there is
   no blur to generate without inventing one. Moment photos and gallery images must be AVIF/WebP and
   at most 1600px wide.
7. **Live stats:** fetch only when a section that shows them becomes visible — `#about`, `#cp` or
   a room panel — and **refresh the numbers in place** (D30). The card is server-rendered with the
   last known value, so the loading state is the freshness line reading "Checking…", not a skeleton
   over a number somebody can already read. A skeleton is still right where there is genuinely
   nothing yet. The answers live in one small store (`lib/useLiveStats.ts`), so a platform is
   **asked at most once per page load** however many sections want it, and two chapters showing the
   same figure can never show two different values.
8. **Heavy libraries** (charts, lightbox) are imported only inside the components that use them.

## 9. Motion

- **The content arrives, not the chapter** (T-152, revising D31). Each chapter's blocks rise and
  fade in one after another, marked by `.stagger` in the markup. **Since T-157 the entrance is a
  one-shot of 0.55s over 28px, played once as the block reaches the screen**, driven by
  `components/layout/RevealOnScroll.tsx`. The
  chapter itself does **not** fade: it used to do both, which meant a chapter arrived finished and
  then its contents moved inside it — two animations on nested elements, and part of why the page
  read as "already there". Content must already be readable at rest, and nothing may sit at
  `opacity: 0` if JavaScript fails; with no JavaScript involved at all here, nothing can.
  - **`.stagger` nests, and the leaf is the subject** (T-153). One class on a chapter animates its
    direct children, so a grid of four cards was one subject and the whole grid arrived together
    the moment it appeared. The grid now carries `.stagger` too, which makes each **card** the
    subject of its own view timeline, so it rises when it reaches the reading position rather than
    when its container did. Applied to the toolkit, project, moment, room, post and journey grids,
    the two about columns and their paragraphs, and chapter 4's stat cards.
    **A container that staggers its children does not animate itself**
    (`.stagger .stagger, .stagger > *:has(.stagger)`), because that is exactly the nested pair the
    bullet above removed. One subject, one movement. The contest table is deliberately one
    subject: eight rows fading in separately is noise, and a table is read as a unit.
  - **The window matters more than the easing.** The first version finished while a block was still
    near the bottom edge, so by the time anyone looked at it the animation was over. It now starts a
    quarter of the way into the block appearing and ends in `contain` — the phase where the block is
    fully inside the viewport — which is where the eye is. `contain` is also the only safe end: the
    spec puts it after `entry` whatever the block's height, so a late child's start can never land
    after its own end, which a `cover` end did for anything taller than the viewport.
  - **T-157 supersedes D31's mechanism, not its rule.** D31 chose a view timeline because "once"
    needs an `IntersectionObserver`, and an observer means a client component setting `opacity: 0`
    on real content. That objection is answered rather than ignored: **the stylesheet hides nothing
    on its own**. `reveal-pending` sits behind `html[data-reveal="on"]`, an attribute set only once
    the script is running, and it is applied **only to elements below the fold at that moment** — so
    JavaScript failing to load, parse or run leaves readable content readable, nothing already on
    screen can blink at hydration, and the worst case strands only blocks nobody has scrolled to.
    With no JavaScript, `html:not([data-reveal])` keeps the old scroll-linked version, which is why
    it is still in `globals.css`.
  - **Why the mechanism had to change at all**, after the owner asked twice to *see* content arrive:
    a view timeline has no duration. Progress is a pure function of scroll position, so the entrance
    advances only while the wheel turns and is finished the instant it stops — one flick and every
    block below has already played, a slow scroll leaves blocks sitting half-faded. Neither reads as
    arrival. A one-shot owns its 0.55s and always completes in front of the eye.
  - **The stagger is 70ms per item, capped at six, and applied per batch.** Items arriving in the
    same observer callback cascade; a block arriving alone waits for nothing. A delay baked into
    `nth-child` would make one late card hang a third of a second before moving.
  - The one exception is the scroll-driven `ChapterConnector`, whose whole point is to appear and disappear. It is
    `aria-hidden`, carries no information that is not in the heading right after it, and renders at `opacity: 0`
    before its gap is reached. Without JavaScript it simply never appears, and no content is lost.
- **A live figure counts up to itself, once, when you first scroll to it** (T-156,
  `lib/useCountUp.ts` and `components/ui/CountUp.tsx`). Four numbers do this: the Codeforces rating
  and problems solved, the LeetCode solved total, and the public repository count.
  - **It starts at the real value and the zero exists only in the browser.** The number is
    server-rendered content, so the markup must contain it; a figure reading 0 without JavaScript
    would not be a missing animation but a **wrong number**. The count is set to zero after
    hydration, while the element is still off screen, so the zero is never seen.
  - **A number already on screen at load does not animate at all.** Going final → 0 → final in
    front of somebody already reading it is a flicker, not an entrance; the first observer callback
    says which case it is, so the choice is free.
  - **A live update always wins.** These figures refresh in place (D30), so a response landing
    mid-count retargets it and one landing afterwards simply replaces the number. The animation is
    decoration on top of the value and never delays or overrides it.
  - **It reserves its final width in `ch`.** Counting 0 → 1369 is one digit wide, then four, and a
    number growing sideways drags its own label across the screen. With `tabular-nums` every digit
    is exactly one `ch`, so the final string's length is an exact reservation rather than a guess
    and the CLS contribution is zero.
- **Hero load sequence (one orchestrated moment):** the photo ring draws in, then the name, title and tagline appear in a stagger, then the chalk arrows draw. Total length 1.2s or less.
- **Chalk connectors** are scroll-linked (see section 7), and **loaded after hydration**
  (`ChapterConnectorLazy`): the road is decoration, so it has no business blocking the first paint,
  and it is the only thing left that uses Framer Motion.
- **Each chapter has its own motif** (`ChapterMotif`), a large, sparse chalk drawing of what the
  chapter is about, sitting behind the content at low opacity. **It draws itself as the chapter
  arrives and then settles.** Every stroke carries `pathLength="1"`, so one CSS rule animates
  `stroke-dashoffset` from 1 to 0 whatever the shape; the timeline is the chapter's own view
  timeline, so it needs no JavaScript and cannot stick. A dashed shape fades instead of drawing,
  because the draw works by owning `stroke-dasharray` and the dashes are already using it.
- **The decorative chalk shapes are server components.** They animate only when `draw` is set, and
  that is CSS now: they used to be client components importing Framer Motion to render static SVG,
  which cost 49 KB gzipped on the first load for nothing (T-148).
- **Cards:** on hover they lift 3px, the border turns gold and a small chalk arrow (`ChalkDart`)
  appears beside "Case study →" and "Enter room →". The hover is **one CSS class**, `.card-lift`,
  because four cards need it and only one of them can use `<Card>`: the room cards and the moment
  cards sit on backgrounds where Card's surface and border tokens disappear. Never hand-copy it into
  a Tailwind string again.
- **Chapter menu:** the chapter you are currently in is marked gold, from `useActiveChapter`.
- **Theme toggle:** a short "floodlight" fade between themes, 200ms.
- **`prefers-reduced-motion`:** turn off scroll-linked drawing and reveals, show the final states,
  and keep only simple opacity hovers. **Collapsing a duration is not the same as removing a
  movement:** the global block in `globals.css` shortens every animation and transition to 0.01ms,
  which stops a slide from being seen but still leaves the element 3px higher at the end, so
  anything that *moves* needs its own `transform: none` under the reduce query, as `.card-lift` has.

## 10. Theme (light and dark)

- Use `next-themes` with `attribute="class"`, `defaultTheme="system"` and `enableSystem`. The user's choice is saved to localStorage by the library.
- All colors come from the tokens in section 5. Check every component in **both** modes before calling it done.
- Images with transparency must be readable on both backgrounds.

## 11. Live stats

All stats go through `GET /api/stats/[platform]`, with server-side fetch, normalized output and caching (`revalidate: 86400`, `Cache-Control: s-maxage=86400, stale-while-revalidate=604800`, both from `lib/stats/cache.ts`). Usernames live in `content/platforms.ts`.

| Platform   | Source                                                                                        | Notes                                                                                                   |
| ---------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Codeforces | Official API: `https://codeforces.com/api/user.info?handles={h}` and `user.rating?handle={h}` | Rating, max rating, rank, rating history for the chart and the contest table                            |
| LeetCode   | `https://leetcode.com/graphql` (**unofficial**)                                               | Solved by difficulty. Server-side only, because the browser blocks it (CORS). Can break without notice. |
| lichess    | `https://lichess.org/api/user/{username}`                                                     | Ratings for rapid, blitz, bullet and puzzles. Shown in the Chess room.                                  |
| chess.com  | `https://api.chess.com/pub/player/{username}/stats`                                           | The chess room's ratings. **Lowercase the username, and send a `User-Agent`**: see below.                |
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
  /** Chess ratings per speed; `rating` carries the headline, which is rapid. */
  ratings?: { rapid?: number; blitz?: number; bullet?: number; puzzles?: number };
  /** GitHub's contribution calendar, one entry per day, for the heatmap. */
  calendar?: { date: string; count: number }[];
  /** Public repository count. */
  repos?: number;
  updatedAt: string;
  ok: boolean;
  /** Which link in the fallback chain answered: what the card is allowed to claim. */
  source: "live" | "cached" | "static";
};
```

`source` was added when the cards were wired up (T-075). `ok` cannot tell the two failure cases
apart, and the wording has to: a value this server fetched twenty minutes ago deserves "Last updated
20m ago", while the static stand-in must say "Static sample data" rather than wear a timestamp
somebody typed. Only `lib/stats/index.ts` sets it, because only the chain knows which link answered,
so an adapter returns `RawPlatformStats`, the same type without that field.

`ratings`, `calendar` and `repos` were added when the adapters were built (T-071 – T-074): the
chess ratings and the GitHub heatmap had nowhere to live in the original shape, even though this
section always asked for both. Adapters are **split into a `fetch…` and a `normalize…`**, so the
shape-mangling half is tested against a saved response with no network (`pnpm test`).

**lichess and chess.com share `lib/stats/chess.ts`.** They are twenty lines each and answer the same
question, so one file is easier to keep consistent than two. lichess is **not in use**: the owner
plays on chess.com, and a room only lists platforms it has a real account for.

**chess.com has two traps, and only a real handle finds them.** The API rejects a mixed-case
username and replies with the lowercase URL it wanted, so the adapter lowercases. And with **no
`User-Agent`, Cloudflare answers with an HTML interstitial and a 200**, so `response.ok` is true and
parsing throws; the adapter sends a descriptive one, as chess.com asks. Both were invisible against
the placeholder handle, which never got far enough to be rejected.

**The handles are the owner's real ones** (2026-10-28): Codeforces `mohammad_shareef`, LeetCode
`moshareef`, GitHub `MMohammedShareeff`, chess.com `MmoshareefM`, CSES `355003`. Everything in
`content/platforms.ts` was read off the platform that day, so the fallback is a true last-known
value. **The GitHub contribution calendar has no fallback at all** any more: a generated year of
plausible squares used to stand in for it, which is the invented figure this section forbids, so the
heatmap appears only once GitHub answers with a real calendar, which needs `GITHUB_TOKEN`. Until
then the card shows the repository count, which is real. **The token exists as of 2026-10-28** and
is in `.env.local`, so the calendar is live in development (222 contributions in the trailing year,
14 public repositories owned); it still has to be set in Vercel before the deployed site has it.

**Nothing on the site is a made-up number.** Every figure is either fetched from the platform that
owns it or derived from the content: the project count comes from the projects collection, the awards
count from the moments, the rating and solved counts from these APIs. `content/platforms.ts` holds
static values for one purpose only, to have something to show when a fetch fails, and the card says
so rather than passing them off as live.

**One fetch a day, not one a visitor.** `STATS_REVALIDATE` (a day) plus `stale-while-revalidate` (a
week) means the first visitor after a day triggers one refresh and everyone else is served the
cache, so a hundred visitors cost the same as one. **Five requests a day in total**, one per
platform, however busy the site is. It was an hour until the owner asked for a day: a contest rating
or a solved count moves a few times a month, so hourly bought nothing and spent 24 requests a day
per platform, and LeetCode's endpoint is unofficial enough that being a quiet neighbour matters more
than freshness. The numbers are still never more than a day behind, and the long stale window means
a platform being down exactly when the cache expires does not drop a card back to the fallback.

**Fallbacks:** if a call fails, return the last cached value with `ok: false`. The card then shows "last updated …" instead of "Live". If nothing is cached, fall back to static values in `content/platforms.ts`. Never show an error or a blank card to visitors.

**"It answered" is not the same as "it has something in it."** `YourHandle` is a real Codeforces
account that has never entered a contest, so the API returns `status: "OK"` and an empty result, and
the first version of the route served that as live: an empty card with a "Live" dot. `hasUsableStats`
in `lib/stats/usable.ts` now decides, for every platform, whether a response carries a rating, a
solved count, a history, a calendar or a chess rating; if it does not, it counts as a failure and the
chain carries on. The same rule rules out inventing a number to fill a gap, which is why an unrated
account has **no** max rating rather than a max rating of zero.

## 12. Content rules

- All text and data live in `/content`. Components don't contain copy, except UI labels.
- **Collections the owner keeps adding to** (moments, projects, posts, journey, skills, profile) live in
  `/content/data/*.json` and are added through the studio (section 19). The matching `/content/*.ts`
  file owns the type and re-exports the JSON, so a component and the studio can never disagree about a
  shape. Hand-editing the JSON is still allowed; both paths validate against the same schema.
- **Once the content moves to Neon (D25), the database is the source of truth** and the JSON files
  are its seed and its offline fallback (section 19). Content is then edited in the studio, not by
  hand, and the page reads it only through `lib/content/read.ts`.
- Use sentence case for buttons and labels. Copy is short, warm and first-person ("I build…").
- Use placeholder content until the owner supplies the real thing, and mark it with a `// TODO(content)` comment.
- These texts are fixed and must stay exactly as written:
  - Title: "Software Developer & Competitive Programmer"
  - Moments subtitle: "It's not about the certificates themselves. It's about the moments, the memories, and the skills I gained along the way."

## 13. Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `section` with `aria-labelledby`, `footer`), and a
  **"Skip to content"** link as the first focusable thing on the page, so a keyboard user gets past
  the sticky bar's eight chapter links in one key (WCAG 2.4.1).
- Visible focus rings: **2px gold at 2px offset, inside a `--navy` halo**. The gold alone is 1.44:1
  on the light page and 1.54:1 on a white card, which is invisible; the halo carries the contrast in
  light mode and the gold carries it in dark mode and on the board bands, so the indicator clears
  3:1 against every background in both themes (T-100). Everything must be usable with the keyboard,
  including panels and filters.
- Panels are proper dialogs: they trap focus, close with Esc, and return focus to their trigger. They
  all go through **`lib/useDialog.ts`**, including the nav menu, which also makes the rest of the page
  `inert` while one is open — `aria-modal` asks a screen reader to stay inside the dialog, `inert` is
  the browser enforcing it.
- Contrast: WCAG AA in both themes, checked by **measuring the tokens**, not by eye. **Gold is never
  text on a light background**, which rules out `hover:text-gold` on anything sitting on `--page`,
  `--surface` or `--tint`: there, the hover affordance is `hover:underline` (which also means the
  state is not signalled by colour alone), and the gold is kept for the border. On the board bands
  gold text is 5.26:1 and stays.
- Decorative chalk SVGs get `aria-hidden="true"`. Charts have a text summary.
- Every image has meaningful `alt` text. The photo's alt text is "Portrait of Your Name".

## 14. Performance and SEO targets

- Lighthouse Performance 90 or higher on mobile. LCP under 2.5s, CLS under 0.05.
- **Initial JS: the framework floor plus at most about 40 KB gzipped of our own.** Measured on the
  production build (T-148): React and the App Router runtime alone are about **170 KB gzipped**,
  which is the floor Next 16 sets and no amount of lazy loading moves. The original "120 KB total"
  target was written before anything was measured and is not reachable with this framework; what is
  controllable is what we add on top, and that is where the budget belongs. The page measured
  **256 KB gz** before T-148 and **207 KB gz** after, the difference being Framer Motion, which was
  in the first bundle to render five static SVGs. Everything that can be lazy must be: the panels,
  the viewer, pdf.js and the chapter connector are, and nothing new joins the initial load without a
  measurement saying why.
- Metadata: the title is `{name} · {title}`, the description is the tagline, and both are read from
  the profile, so renaming yourself in the studio renames the browser tab, the share card and the
  search result together. The title itself is the fixed wording in section 12 and lives in code.
- **The Open Graph card and the favicon are generated routes**, `app/opengraph-image.tsx` (1200×630,
  the hero on board blue) and `app/icon.tsx` (the monogram, 32px), built from the profile for the
  same reason — a committed PNG goes stale silently. `openGraph.images` is **not** set in the
  metadata export: the route registers itself, and naming it twice emits the tag twice.
  **`lib/ogColors.ts` is the one place allowed to repeat a palette hex**, because Satori renders
  these images with no stylesheet and `var(--board)` resolves to nothing there. No custom font is
  loaded: Satori cannot read `next/font`'s output, and fetching a font during the build would make
  the build fail for reasons unrelated to the code.
- **Every absolute URL comes from `lib/siteUrl.ts`** (section 20), which resolves
  `NEXT_PUBLIC_SITE_URL`, then Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, then localhost — never
  `VERCEL_URL`, which is one immutable deployment and makes a canonical link worse than none. It
  feeds `metadataBase`, the canonical
  link, the Open Graph and Twitter images, the JSON-LD `url` and `sitemap.xml`. Never hard-code the
  host, and never ship `localhost` or a preview URL in the metadata. The value is the
  `*.vercel.app` address (D24), and swapping in a custom domain later is this one variable.
- JSON-LD `Person` schema with `sameAs` links.
- `sitemap.xml` and `robots.txt`. Hash-based panels are client-only, which is fine for a single page.
  `robots.txt` disallows `/studio` and `/dev`, which are also `noindex`: the admin must never be in a
  search result.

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
pnpm dev            # local dev (also serves the content studio at /studio)
pnpm build          # production build (runs check:content first). NOT while dev is running: see below
pnpm build:verify   # the same build, into .next-verify, safe to run while dev is running
pnpm lint           # eslint
pnpm typecheck      # tsc --noEmit
pnpm test           # node --test: the stats adapters against saved responses
pnpm check:content  # validates content/data/*.json against the studio schema
pnpm studio         # pnpm dev, then open http://localhost:3000/studio
```

`dev` and `build` first run `scripts/copy-pdfjs-assets.mjs`, which copies the pdf.js worker and
standard fonts into `/public/pdfjs`. That folder is generated, not committed.

Before finishing any task, run `pnpm lint && pnpm typecheck && pnpm test && pnpm build`. Then check
the change at 390px and 1440px, in light and dark.

**Never run `pnpm build` while `pnpm dev` is running** (T-149). They both own `.next`: the build
rewrites `BUILD_ID`, the manifests and every chunk filename, so the page already open in the browser
starts asking for chunks that no longer exist and the dev client **reloads it about once a second,
indefinitely**. It looks exactly like a bug in the site. Use **`pnpm build:verify`**, which runs the
same checks and the same build into `.next-verify` (via `NEXT_BUILD_DIR`, read by `next.config.ts`)
and cannot touch the dev server's state. `pnpm build` is unchanged, because that is what Vercel runs.
If it happens anyway: stop the dev server, delete `.next`, start it again.

**Replaced an image and the page still shows the old one?** It is the **server**, not the browser
(T-155). Next 16 caches every optimized image for four hours by default and serves it from
`.next/dev/cache/images` **without rechecking the file on disk**, so a hard reload does not help and
neither does a private window. It is cached per request (url + width + quality), so the widths you
happen to have reloaded come back correct while the width your screen actually asks for stays stale,
which makes it look like a browser problem. `next.config.ts` now sets `images.minimumCacheTTL` to
**0 in development** and keeps four hours in production, where the source only changes on a deploy.
If one survives anyway, delete `.next/dev/cache/images`: it is a cache and regenerates, and unlike
the manifests it is safe to remove with the dev server running.

`pnpm test` uses **Node's own test runner**, so there is no test framework in the dependency list.
Node also strips the types off a `.ts` file, which is what lets the tests import the adapters
directly; the only rule that follows from it is that a file the tests reach must use relative
imports, because Node cannot resolve the `@/` alias.

## 17. Do and don't

**Do**

- Reuse `SectionHeader`, `Card`, `Chip`, `Button`, `StatTile` and the chalk components.
- Keep every section independent and lazy, with its own skeleton.
- Keep the chalk decorations subtle, and keep programming the hero of the story.
- Add a certificate, project, post or timeline entry through `/studio` (section 19), then commit the
  JSON and the uploaded files it wrote.

**Every new piece of UI follows the page, not the other way round** (the owner's standing
instruction, 2026-10-28). Before adding anything visual, three questions, in order:

1. **Does it fit what is already there?** The same tokens, the same chalk vocabulary, the same
   spacing. A new pattern needs a reason that a reused one could not satisfy.
2. **Is this the simplest version of it?** Section 17 prefers simple over clever every time. The
   progress line replaced seven animated connectors because 2px said the same thing (D35); the
   motif is three strokes rather than an illustration; the toolkit accent is a palette name rather
   than a colour picker (D33).
3. **Does it follow the conventions a visitor already knows?** Progress at the top, a mark beside a
   link, numbers right-aligned, a dash where there is no value, the primary action first. Novelty in
   a portfolio's furniture costs the reader and buys nothing.

Decoration never costs legibility, layout stability or the keyboard. If a choice is between looking
interesting and being easy to read, it is not a choice.

**Don't**

- Add new routes for main content (D1).
- Hard-code colors, or use colors outside the palette.
- Use real club logos, crests, player photos or game-branded card designs (D12).
- Fetch third-party APIs from the browser.
- Add heavy 3D libraries or autoplaying video.
- Expose the studio or its API routes in production, or give them any way to write outside
  `/content/data` and the `/public` upload folders (section 19).

## 18. Open questions (ask the owner)

Answered: hosting is Vercel Hobby on the `*.vercel.app` subdomain (D24), the address is
**`mohammedshareef.vercel.app`** (D24, settled 2026-10-28), content moves to Neon Postgres for the
deployed studio (D25), there is no contact form (D26), Resend is the email service for whenever
something needs to send (D28), chess ratings come from **chess.com**, and **CSES is a hand-entered
number plus a link** (D32).

- Real name, handles and photo, plus the CV PDF.
- **The handles for the live stats**: Codeforces, LeetCode and GitHub. Chapter 4 stays on static
  sample data until these exist. **Chess is chess.com** (settled), and the chess room shows that one
  badge; the lichess adapter stays for if an account is ever added.
- Is there an AtCoder or CodeChef account to add to the competitive programming chapter?
- **Admin sign-in: Google, or a code emailed to `ADMIN_EMAIL`?** Google is fewer moving parts and no
  email sending. A code works even if the Google account changes. Google is the default (D27).
- The Google account to sign in to the studio with, which does not have to be the address shown on
  the page.

## 19. Content studio (`/studio`)

Adding a certificate, a post or a project must never mean editing code (D23). `/studio` is a local
authoring page: a form for every collection the owner keeps adding to, writing straight into
`/content/data/*.json` and `/public`.

### Where the content lives

**Today, and in development: files.** `content/data/*.json`, edited by the local studio, committed
with the rest of the code.

**Once D25 and D27 land: Neon.** The deployed studio writes rows, so the database is the source of
truth for the studio's collections, `lib/content/read.ts` is the only thing the page reads content
through, and the JSON files become the **seed** for a fresh database and the fallback if the database
cannot be reached. Uploads go to Vercel Blob and the row keeps the URL. The local studio keeps
working against files, so the site is still editable and runnable with no network and no database.

Reads are cached for an hour and **revalidated on write**, so a save shows up at once rather than
when the cache happens to expire, and a visitor never waits on a query.

### How it works

1. **Data:** each editable collection is a JSON file in `/content/data`. The typed module in
   `/content` imports it and exports the same type it always did, so no component changes.
2. **One schema:** `lib/studio/schema.ts` describes every collection and every field (kind, label,
   help text, required, options). The form renders from it and the API validates against it, so a new
   field is added in exactly one place. The kinds are text, textarea, paragraphs, date, month, select,
   chips, checkbox, number, url, image, **images** (an ordered gallery), file, group and list.
3. **Saving:** the form posts the whole collection to `PUT /api/studio/collection/{name}`, which
   validates it, then rewrites the JSON file with two-space indent and a trailing newline so the diff
   stays readable. `GET` reads it back.
4. **Uploads:** `POST /api/studio/upload` takes one file plus a target (`certificate`,
   `moment-photo`, `project-cover`, `profile-photo`, `cv`), writes it into the matching `/public`
   folder under a slugified name, and returns the public path to put in the field. It accepts only
   PDF, PNG, JPEG, WebP and AVIF, and nothing over 12 MB.
5. **Development only *until phase 13*.** Today the page and both routes answer **404** unless
   `NODE_ENV === "development"`, because they write files and Vercel's filesystem is read-only at
   runtime. From D27 the studio is deployed and the gate becomes **authentication**: signed in as
   `ADMIN_EMAIL`, or 404. The gate is never removed, only swapped, and it is checked on the server in
   every route, never only in the page.
6. **Commit it.** The studio edits files in the repository, not a database. After a save it shows the
   `git add` and `git commit` lines for the files it touched, because nothing is live until they are
   pushed.

### Collections

| Collection | File                         | What it is                                            |
| ---------- | ---------------------------- | ----------------------------------------------------- |
| `moments`  | `content/data/moments.json`  | Certificates, awards, competitions, volunteering (§7) |
| `projects` | `content/data/projects.json` | The project cards **and the whole case study** (D29)   |
| `posts`    | `content/data/posts.json`    | Hobby room posts                                      |
| `journey`  | `content/data/journey.json`  | Education, experience, activities, volunteering       |
| `skills`   | `content/data/skills.json`   | The four toolkit cards and their chips                |
| `stats`    | `content/data/stats.json`    | Figures from a platform with no API, typed (D32, T-077) |
| `profile`  | `content/data/profile.json`  | Name, tagline, about, socials, CV (a single record)   |

Two more collections arrive with phase 13, because the owner has to be able to add a *part* of a
section, not only a record inside one:

| Collection | File or table | What it is                                                                  |
| ---------- | ------------- | --------------------------------------------------------------------------- |
| `rooms`    | `rooms`       | The training-ground rooms, which are also the post tags (T-134)             |
| `posts`    | `posts`       | Gains a cover image, a description and a body for the full read (T-135)     |

A post's body follows D29: a field, not an MDX file, for the same reason.

**A new part of a section must never need a code change.** The owner's standing instruction
(2026-10-28): *"I want always from my private page to be able to add/remove any link or edit it,
add/remove any post or edit it, and like that for all, to have full control of the content."* So the
test for every list on the site is not "can a record be edited" but **"can a row be added and
removed without a commit"**. Links are the open case: `profile.socials` is a union of four ids, so a
fifth link needs code today (T-138 makes it a slug plus a chosen icon). A link that drives a *fetch*
keeps its handle in `content/platforms.ts`, because an adapter is code; every other link is data.

The toolkit already works the right way: it is
an array, so a fifth card is "New card" in the studio and the grid renders however many exist.
Anything that currently reads as a fixed set of parts moves the same way: the rooms and post tags
(T-134), and the moment types, journey types and social kinds, which are unions in the code today and
become editable option lists. Where a part needs an icon, the icon is picked from a named list rather
than typed, so a new card cannot name an icon that does not exist.

The fixed texts in section 12 are **not** editable in the studio: the title and the moments subtitle
stay in code, so they cannot be reworded by accident.

### Rules

- The studio is a tool, not a chapter: it is outside D1's one long page, it is `noindex` and
  disallowed in `robots.txt`, and nothing on the public site links to it.
- It uses the same tokens and shared components as the portfolio. No hard-coded colors.
- Keyboard usable, with every label, help text and validation message tied to its field.
- Every write is restricted to `/content/data` and the `/public` upload folders. Paths are resolved
  and checked against those roots, so a crafted file name cannot escape them.
- The API refuses a save that would leave a required field empty, and the form says which field.

## 20. Deployment and environment

**Cost: nothing, now or later.** No domain to renew, no paid tier anywhere. Decisions D24 to D28.

### Hosting: Vercel Hobby (D24)

- Free for personal, non-commercial use, which this is. It gives the serverless functions the stats
  proxy needs, an edge cache in front of them, automatic HTTPS, and a preview deployment per branch.
- Exceeding a Hobby limit **pauses that feature for the rest of the 30-day window and bills nothing**.
  Hourly-cached stats and a static page are nowhere near the limits.
- Deploy from GitHub: `main` is production, other branches get preview URLs. The build command is
  `pnpm build`, which runs `pnpm check:content` first, so invalid content fails the deploy instead of
  reaching a visitor.

### The address: `*.vercel.app` (D24)

There is no custom domain, so there is no DNS, no registrar account, no certificate to wait for and
nothing to renew. **The Vercel project name is the address**, and it is
**`mohammedshareef.vercel.app`** — chosen because a recruiter can copy it off a CV without asking how
it is spelled, and because it reads like a person rather than a repository. The Vercel project must
therefore be created with the name `mohammedshareef`.

Renaming the project later changes the URL and breaks any link already shared, so pick before sharing
it anywhere.

**Adding a custom domain later** is one evening's work and does not touch the code: buy or claim it
(the GitHub Student Developer Pack has offered a free `.me` for a year, renewal paid), add it in
Vercel → Settings → Domains, set the `A` and `CNAME` records Vercel shows, wait for HTTPS, redirect
`www` to the bare domain, then change `NEXT_PUBLIC_SITE_URL` and redeploy. The `*.vercel.app` URL
keeps working.

### Database: Neon (D25)

- **Why there is one at all:** the deployed studio writes content, and Vercel's filesystem is
  read-only at runtime. Something has to hold the rows.
- **Why Neon:** the free tier has no expiry and does not pause a project for being idle, which is
  what a portfolio looks like most weeks. Supabase's free tier pauses after about a week of low
  activity, so it is deliberately not the choice. Neon's compute sleeps when idle and wakes on the
  next query, which costs a cold start of a second or so on a request that misses the cache; the
  hourly cache means a visitor almost never pays it.
- **Drizzle** for the schema and queries, with migrations generated into `/drizzle` and committed.
  One table per studio collection, mirroring `lib/studio/schema.ts`.
- **Only content.** No contact messages (D26), no analytics, no view counters, no visitor data. If
  that ever changes, it is a new decision and a new table, and it stores only what the feature needs.
- `DATABASE_URL` is the pooled Neon connection string, server-side only. The seed script loads
  `content/data/*.json` into an empty database, so a fresh environment is one command from working.

### Uploads: Vercel Blob (D25)

Certificates, photos, covers and the CV are files, not rows. The deployed studio sends them to Vercel
Blob and stores the returned URL in the database. Locally the studio keeps writing into `/public`,
so development needs no cloud account at all. Blob's free tier is generous next to a portfolio's
handful of PDFs and images; keep images at most 1600px wide and WebP or AVIF (section 8) and it stays
irrelevant.

### Admin sign-in (D27)

Auth.js with Google, and a single allowed address in `ADMIN_EMAIL`. Everything is checked on the
server: the studio page and every `/api/studio/*` route verify the session and the address, and
answer 404 otherwise, so an unauthenticated request cannot tell the studio exists. No user table, no
passwords, no registration: there is one owner.

### Email: Resend (D28)

Nothing sends mail today, because there is no contact form (D26). The one likely use is emailing a
sign-in code if that is ever preferred to Google. Resend's free tier is 3,000 a month and 100 a day,
and sending from a plain `*.vercel.app` deployment means using its test sender, since there is no
domain to verify. `RESEND_API_KEY` is only needed once something actually sends.

### Environment variables

`.env.local` is **never committed** and is already git-ignored. `.env.example` lists every variable
with an empty value, and a new variable goes into both it and this table in the same change. A server
secret must never be prefixed `NEXT_PUBLIC_`, which would publish it to the browser.

| Variable               | Set where               | What it is for                                               | Needed by     |
| ---------------------- | ----------------------- | ------------------------------------------------------------ | ------------- |
| `NEXT_PUBLIC_SITE_URL` | Vercel and `.env.local` | Canonical base URL for metadata, OG, JSON-LD and the sitemap | T-102, T-103  |
| `GITHUB_TOKEN`         | Vercel and `.env.local` | GitHub GraphQL for the contribution calendar. Read-only scopes | T-073       |
| `DATABASE_URL`         | Vercel (server)         | Neon pooled connection string                                | T-130         |
| `BLOB_READ_WRITE_TOKEN`| Vercel (server)         | Vercel Blob uploads from the deployed studio                 | T-133         |
| `AUTH_SECRET`          | Vercel (server)         | Auth.js session signing                                      | T-132         |
| `GOOGLE_CLIENT_ID`     | Vercel (server)         | Google sign-in                                               | T-132         |
| `GOOGLE_CLIENT_SECRET` | Vercel (server)         | Google sign-in                                               | T-132         |
| `ADMIN_EMAIL`          | Vercel (server)         | The one address allowed into the studio                      | T-132         |
| `RESEND_API_KEY`       | Vercel (server)         | Only if something sends mail (D28)                           | later         |

**A missing variable degrades its feature and never breaks the page.** No `GITHUB_TOKEN` and the
heatmap falls back to static values with the card saying so (section 11); no `DATABASE_URL` and the
page reads the JSON seed (section 19); no auth variables and the studio simply 404s. Nothing throws
at a visitor.

### Accounts, in order

1. **Vercel** — sign in with GitHub, import the repository, pick the project name, deploy. The site is
   live from here.
2. **Neon** — create the project, copy the pooled connection string into `DATABASE_URL`, run the
   migration and the seed (T-130).
3. **Vercel Blob** — a store in the same Vercel project; it provides `BLOB_READ_WRITE_TOKEN` (T-133).
4. **Google Cloud Console** — an OAuth client for sign-in: client id, secret, and the callback URL
   for both the deployed site and `localhost` (T-132).
5. **Resend** — not yet. Only when something needs to send mail (D28).

No registrar, no DNS provider, no payment method anywhere in that list.

## 21. Decision log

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
| 2026-10-27 | D24: **Vercel Hobby on the `*.vercel.app` subdomain**, no custom domain. The free Student Pack `.me` was offered and turned down: year one is free but the renewal is paid, and a link that dies when a renewal is missed is worse than a plain subdomain that never does. The project name is therefore the address and is chosen deliberately (section 20); a domain can be added later by changing one environment variable. |
| 2026-10-27 | D25: **Neon Postgres plus Drizzle**, with **Vercel Blob** for uploaded files. This follows from wanting the studio deployed (D27): Vercel's filesystem is read-only at runtime, so a hosted editor has to write somewhere else. Neon's free tier has no expiry and does not pause an idle project, unlike Supabase's, which matters for a site that is quiet for weeks. The JSON files stay as the seed and the offline fallback, so the project still runs with no database. Numbered D24 onward rather than D14 to D16 as the task asked, because D14 to D19 are taken by superseded navigation decisions and reusing a retired number would make this log unreadable. |
| 2026-10-27 | D26: **the contact form is removed.** The owner does not want messages arriving through the portfolio: the chapter now offers the email address, the GitHub, Codeforces and LinkedIn links with copy buttons, a `mailto:` button and the CV card. This also deletes a whole class of work and risk, namely spam, rate limiting, validation, deliverability and holding other people's messages. Supersedes the form in section 6 chapter 8, and cancels T-080 and T-081. |
| 2026-10-27 | D27: **the studio is deployed**, behind Google sign-in restricted to `ADMIN_EMAIL`, writing to Neon. The point is adding a project or a certificate from a phone, with no repository and no redeploy. The dev-only 404 gate is not removed but swapped for an authentication gate, checked on the server in the page and in every route. |
| 2026-10-27 | D28: **Resend** is the email service if anything ever needs to send. Nothing does yet, now that there is no contact form, so no key is configured; the first likely use is an emailed sign-in code if that is preferred to Google. |
| 2026-10-27 | Anything that reads as a fixed set of *parts* of a section becomes data rather than a union in the code: the rooms (which are also the post tags), and in time the moment types, journey types and social kinds. The toolkit already worked this way, which is why a fifth card needs no code. A post also gains a cover image, a description and a full body so each one can be read in place. Recorded in section 19, ticketed as T-134 and T-135. |
| 2026-10-27 | D29: **a case study is fields, not an MDX file.** T-061 could not be built as specified: the panel was supposed to render `content/projects/{slug}.mdx`, but a bundled MDX import has to be registered in code, the studio can only write JSON, and on Vercel it cannot write files at all, so every new project would have needed a commit to get a case study. That is exactly what D23 exists to prevent. The `projects` collection therefore gained `role`, `timeline`, `team`, `problem[]`, `plan[{title,detail}]`, `plays[{title,detail}]`, `learned[]` and `gallery[]`, the three placeholder `.mdx` files were retired with their prose moved into the JSON, and the studio gained an `images` field kind for ordered galleries. Section 7's list of sections is unchanged: it always described fields rather than prose. Revises section 3, section 4, section 7 and section 19, and supersedes T-043's note about deriving `projects.ts` from the MDX frontmatter, which would have pointed the dependency the wrong way. |
| 2026-10-28 | D30: **live stats refresh in place.** Section 8 asked for skeleton cards until the fetch returns, which would have replaced three cards of readable, server-rendered numbers with grey blocks on the way past, for no gain: the same reasoning as D20. The loading state is the freshness line instead. `PlatformStats` gained `source` (`live`, `cached` or `static`) in the same change, because `ok: false` covers both "the platform is down, here is what we last saw" and "nothing has ever answered, this number is a stand-in", and those two must not read the same on the card. |
| 2026-10-28 | The chapter 4 contest table **drops the "Solved" column** and shows the **last 8 contests**. Codeforces's `user.rating` gives rank and ratings per contest but not problems solved, and getting that would mean pulling every submission the account has ever made and grouping it, which is a lot of requests for one column. The row limit came out of testing against a real handle: `tourist` has 310 rated contests, and the table had no cap. The rating chart still draws the whole history, where all of it is the point. |
| 2026-10-28 | Chapter 1's two platform tiles read the live figures too (T-076), which moved the live-stats fetch from "one chapter asks" to a small shared store: a platform is asked once per page load whoever wants it. They had been deriving "Problems solved" and "Contest rating" from the static fallbacks, so the moment chapter 4 went live the same two numbers sat on one page with different values. The tiles carry **no** freshness marker, unlike the stats cards: a summary tile claims nothing about its own age, and four dots and four timestamps would bury the four numbers. Revises section 8 point 6. |
| 2026-10-28 | D31: **the section reveal is scroll-linked CSS, not a one-shot** (T-090). Section 9 asked for 16px over 0.5s, once, and also forbade ever leaving content at `opacity: 0` if JavaScript fails. Those two cannot both hold: firing exactly once needs an `IntersectionObserver`, which means a client component setting `opacity: 0` on eight chapters of real content. A view timeline needs no JavaScript at all, cannot get stuck part-way because progress is a pure function of scroll position, and degrades to no animation where it is unsupported. The trade is that scrolling back down past a chapter replays its entrance. The same ticket collapsed four hand-copied card hovers into one `.card-lift` class and added `ChalkDart`, a server-rendered chalk flourish, because `ChalkArrow` is a Framer Motion client component and a decoration on every card must not pull an animation library into the page. |
| 2026-10-28 | T-100's measured contrast pass changed three things in the rulebook. The **light-theme green and red are darker** (`#177650` and `#C52B2B` for `#1F9D6B` and `#D64545`): as *text* the originals were 3.23:1 and 4.11:1 on the page, and the Δ rating column is text. The **focus ring gained a navy halo**, because gold at 1.44:1 on the light page made the one indicator a keyboard user cannot do without invisible. And **`hover:text-gold` is gone from every light background** (about eighteen places), replaced by an underline: section 13 already said gold is never text on white, and a hover state has to meet 4.5:1 like any other text. Also added the skip link section 13 never had, moved the nav menu onto `useDialog`, and made the page `inert` behind an open dialog, which closes the gap T-050 left open. |
| 2026-10-28 | **Live stats refresh once a day**, not once an hour (`lib/stats/cache.ts`), at the owner's request: a rating or a solved count moves a few times a month, so hourly spent 24 requests a day per platform for nothing, and LeetCode's endpoint is unofficial. Five requests a day in total now, whatever the traffic. Two bugs went with it, both found by the owner in the browser and both invisible in code review. **`cn()` was deleting half the `text-*` classes it merged**: tailwind-merge only knows Tailwind's own names, so `text-ui` and `text-on-gold` landed in one group and the last one won — every gold button inherited white text from the board band (1.6:1) and every chalk note rendered at body size. `lib/cn.ts` now extends tailwind-merge with this project's type scale and palette. And **T-100's `inert` change killed every panel's close button**: the selector matched `header, main, footer` anywhere in the document, and `Drawer` and `DocumentViewer` each have their own, so the dialog's own header was made inert along with the page. It now skips landmarks in both directions. |
| 2026-10-28 | Three owner answers. The address is **`mohammedshareef.vercel.app`** (§20, so the Vercel project must be named `mohammedshareef`). Chess ratings come from **chess.com** alone, so the chess room shows one badge and the lichess adapter stays unused rather than showing a placeholder. And D32: **CSES is a hand-entered number plus a link**, because it has no API — scraping its profile page would break silently the first time the markup changed, and the owner would rather type a number they trust in the studio than watch a card lie. Ticketed as T-077. |
| 2026-10-28 | The owner's real identity and handles are in, and each one was called before being written down: Codeforces `mohammad_shareef` (1369, peak 1606, 90 rated contests), LeetCode `moshareef` (10 solved), chess.com `MmoshareefM` (rapid 415, blitz 347) and GitHub `MMohammedShareeff` (14 public repositories). Three are **live**; GitHub needs `GITHUB_TOKEN` and degrades to the real repository count. Every fallback in `content/platforms.ts` is now a value a platform actually returned, including the eight most recent real contests, and **the generated contribution calendar is deleted** — a year of plausible squares was the one genuinely invented figure on the site. The live call also found two chess.com traps a placeholder handle could never reach: the API wants a lowercase username, and with no `User-Agent` Cloudflare returns HTML with a 200, so `response.ok` was true and parsing threw. CSES is a link for now (D32, T-077). Also recorded the owner's standing instruction that **every list must be add/remove-able from the studio, links included**, which is T-138, and a colour per toolkit block, which is T-139 and needs a palette decision first. |
| 2026-10-28 | T-140, the owner's list after seeing the real data. Chapter 4 is **"Problem solving and competitive programming"**, and its contest table now **merges Codeforces and LeetCode**: every history row carries its platform, a link to the contest and, where the platform publishes one, the problems solved — so the table gained a **Solved** column and clickable contest names. Codeforces does not report problems solved per contest and shows a dash rather than a zero; LeetCode does, which is why its adapter grew `userContestRankingHistory` (the account has entered no LeetCode contest yet, so that half fills itself later with no further work). **GitHub activity moved to chapter 3**, because a contribution graph counts everything and is therefore a picture of building rather than of solving; the **Problem-Solving repository** took its place beside the ratings. The profile links became visible pills with icons, the **contact chapter stopped listing the same four links twice**, and `components/icons/brand.tsx` now draws the GitHub and LinkedIn marks lucide v1 removed, plus the football and the knight that section 3 always planned and that a goalpost and a crown were standing in for. Ticketed but not built: the problem-setting section and the chapter's own posts (T-141), a background motif per chapter (T-093) and the arrival moment (T-094). |
| 2026-10-28 | Two owner choices. Chapter 7 is **"Off the pitch"** (T-145), because a training ground is still the workplace and the chapter is about what happens away from it; the eyebrow stays "beyond the code" and now reads as the explanation above the name. And a toolkit card can carry an **accent chosen from the palette** (T-139, D33): the names are `none`, `gold`, `board`, `navy`, `green` and `red`, offered as a select in the studio and stored as a name, never a hex. Each is paired with a measured foreground in both themes, because a filled tile needs its own text colour: green and red are dark in light mode and bright in dark, so white reads on them in one theme and navy in the other. The owner turned down new accent tokens, so "C++ blue" is out of scope and no colour can arrive that fails contrast or fights the page. |
| 2026-10-28 | The owner's second pass, with three measurements behind it. **Solved counts are real** (T-146): `user.rating` does not report them and `contest.standings` refuses a single handle, but `user.status` gives both numbers — 988 distinct problems with an accepted verdict, and the count for each round from `CONTESTANT` submissions only, so practising afterwards does not inflate the day. The table's Solved column is therefore filled for Codeforces as well as LeetCode, and chapter 1's tile is the **sum** across platforms. **The contact chapter was reorganised** (T-147) into what a visitor wants in order — the ask with the one button, then every link as a tile, then the CV with room to breathe — and the **footer is board blue**, so the page closes on the colour it opens with. **Brand marks carry their own colours** (D34), on white tiles so their contrast cannot change with the theme. And **the lazy loading was genuinely wrong** (T-148): every chalk shape was a client component importing Framer Motion to render a static SVG, so the first load carried an animation library for decoration. The shapes are server components drawing in CSS, the connector loads after hydration, and the initial JavaScript fell from **256 KB gzipped to 207 KB**. The rest is React and the App Router, about 170 KB, which is the framework's floor: section 14's "120 KB total" was never reachable and now says what is. |
| 2026-10-28 | **`pnpm build` while `pnpm dev` is running breaks the dev server** (T-149), which is what "the page keeps refreshing" turned out to be: both own `.next`, so a production build replaces the build id, the manifests and every chunk filename, the open page asks for chunks that no longer exist, and the dev client reloads about once a second for ever. The log was unambiguous once read — a full document load every 1.1s, no errors, with the dev manifests four hours older than the build artefacts beside them. `next.config.ts` now reads `distDir` from `NEXT_BUILD_DIR`, and **`pnpm build:verify`** runs the same checks and build into `.next-verify`, which nothing else reads. `pnpm build` is untouched, because Vercel runs it. Recorded in section 16 as a rule, because the mistake was mine, repeatedly, and it is invisible from the code. |
| 2026-10-28 | The owner's third pass, mostly spacing and polish. **D35: the chapter connectors are out of the page** and a 2px reading-progress line sits on the nav's bottom edge instead — the seven legs were three and a half screens of near-empty page, and the line carries the same information in no space at all (scroll-driven CSS, so no JavaScript and no scroll listener). The files stay on disk, unused, as asked. **The hero was reworked**: a larger photo in a soft squircle with a filled gold block offset behind it rather than a thin ring, the "that's me" note now **pointing at** the photo rather than away from it (its arrow is the component's job, so the content cannot contradict the picture again), the loose gold underline **removed** — it floated at a fixed width under a title it could not measure — and the chalk gestures arranged as one board rather than three stickers. **The content inside each chapter now staggers in** (`.stagger`), so a chapter assembles rather than appearing finished. **Real marks for Codeforces and LeetCode** (the first was a trophy, the second a bracket glyph), used in the chapter, the table, the contact tiles and the footer. **The contest table** shows the judge as its mark, the rating change as a quiet tinted pill, and rows that respond to the pointer. And **T-151: the refresh cadence is per call** — two minutes for a Codeforces rating, five for chess.com, ten for the unofficial LeetCode endpoint, fifteen for the GitHub calendar, and a day for the megabyte submission list behind the solved counts, which moves by one or two a day. Section 17 now carries the owner's standing rule: fit the page, prefer the simplest version, follow the conventions a visitor already knows. |
| 2026-10-28 | T-152, two owner notes. **Chapter 1's four stat tiles became one panel**, divided by hairlines, with an icon beside each number: four bordered boxes were four frames around four short facts, which is a lot of furniture for very little. The numbers themselves are untouched, because they are real and took work to be true (T-146). The icon is **named in the content** and resolved in the component, so a stat can never name an icon that does not exist. And **the entrance animation was retuned**, because the owner was right that content "felt like it was already there": the window ran `entry 5% cover 18%`, which finished while a block was still near the bottom edge, so the page animated things nobody was looking at yet. It now starts a quarter of the way into a block appearing and ends in `contain`, the phase where the block is fully inside the viewport. `contain` is also the only safe end — the spec puts it after `entry` whatever the block's height, whereas a `cover` end inverted the range for any block taller than the viewport, and an inverted range is not an animation. The section-level `.reveal` is **gone** with it: a chapter fading in as one block while its children staggered inside it was two animations on nested elements, which is the other half of why it read as pre-placed. Revises D31 and section 9. |
| 2026-10-28 | T-153, the owner's fourth pass. **`GITHUB_TOKEN` is set**, so the contribution heatmap is real rather than absent; it still has to be added in Vercel for the deployed site. **The hero photo is a circle with a gold ring again**, which is what D7 said: T-150's squircle with an offset gold block was an attempt at something more modern and the owner said it looked bad, so the simplest version won, as section 17's second question asks it to. The photo keeps the size it gained. **The entrance animation goes one level deeper**: `.stagger` now nests, so the subject is the card rather than the grid it sits in, and a container that staggers its children no longer animates itself — the owner's words were "not for the whole content as once, but as I go with the content". **Chapter 4's "favourite topics" chips are gone**: six words of `TODO(content)` placeholder, and a claimed strength is the one thing in that chapter nobody can check. **The contact chapter lost two lines** — the explanatory paragraph under the availability heading and the "fastest way to reach me" chalk note — leaving one sentence and one button, which is what a primary action next to an email address needs. And **the CV thumbnail became optional** (`components/ui/CvThumb.tsx`), because requiring it made "put your real CV up" a two-part job and a stale thumbnail beside a new PDF previews a document that no longer exists. Every file the site is still faking is listed with its exact path in **`ASSETS.md`**. |
| 2026-10-28 | T-154, the owner's fifth pass, all of it subtraction. **The hero loses the "THE GAME PLAN" eyebrow and the four dashed interest pills**: the pills named the four rooms chapter 7 is built from and the tagline already lists the same four in a sentence, so the hero now carries only what nothing else can. The load ladder was **recut** to five even steps ending at 1.0s rather than left with gaps. **Chapter 1's four numbers are gone entirely**, and `content/stats.ts` and `HeadlineStats.tsx` with them — every one of them was a summary of something the page proves properly further down, with its own freshness line, so here they were a second and staler copy; the chapter is now server-rendered prose with no client JavaScript. **Background gestures are now one per section, and representative or absent** (section 7): the hero's floating X and O were markers for a play nobody was drawing, and the pitch markings behind "Off the pitch" argued with the heading above them, so both are gone, while each chapter's `ChapterMotif` stays because that is the representative drawing. And **the photo is cropped `object-top`**: the source is a 433x577 portrait, so a square `object-cover` crop centres itself and starts 72px down, within a few pixels of the top of the owner's head — the right default for any portrait, because a face sits near the top of its frame and a centred crop eats the space above it first. |
| 2026-10-29 | T-156, a scroll-loading and scroll-animation pass that **added only what was missing**. The survey came first and it mattered: the near-viewport observer, the skeleton-and-`defer` path, anchor jumps that mount a section before scrolling, panels and pdf.js split and prefetched on hover, lazy images with a `bg-tint` box, the 16px rise, the nested per-card stagger, the 280ms drawer and sheet, and the reduced-motion handling were all already built, so duplicating them was the main risk. Three things were genuinely absent and are now in: **counting numbers** (§9), **near-viewport idle prefetch of the overlay a chapter can open** (§8 point 4), and **paged lists, six at a time, with a real button behind the sentinel** (§8 point 5). Cost: **207.0 KB gz to 207.5 KB gz** of initial JavaScript, measured both times from the scripts the prerendered page actually loads. **Three asks were declined, each against a decision already taken with a measurement behind it**, and each would have broken the requester's own rule that content stays visible without JavaScript: holding all eight chapters behind skeletons is exactly what D20 reversed, because a chapter of server components has its markup in the payload already and gating it only removes it from the crawlable DOM; `placeholder="blur"` needs a `blurDataURL` that a runtime content path cannot produce without inventing one (§8 point 6); and the chalk connectors between chapters were deleted at the owner's own request in D35, with the per-chapter motif already drawing itself on scroll in their place. |
| 2026-10-29 | T-157: **the content entrance becomes a one-shot**, because the owner asked twice to actually see blocks arrive and the scroll-linked version structurally could not deliver that. A view timeline has no duration — progress is a pure function of scroll position — so the entrance advances only while the wheel turns and is over the instant it stops: one flick and everything below has already played, a slow scroll leaves blocks half-faded, and neither reads as arrival. `components/layout/RevealOnScroll.tsx` now plays 0.55s over 28px, once, as each block reaches the screen, with a 70ms cascade **per batch** so a row of cards follows one another while a lone block waits for nothing. **D31's rule survives even though its mechanism does not**: the stylesheet hides nothing by itself, `reveal-pending` sits behind an `html[data-reveal="on"]` attribute the script sets after hydration, and only elements **below the fold at that moment** are ever marked — so a JavaScript failure leaves readable content readable, hydration cannot make on-screen content blink, and `html:not([data-reveal])` keeps the old scroll-linked version for a browser with no JavaScript at all. Verified on the production build: no `reveal-pending`, no `data-reveal` and no `opacity:0` in the server-rendered markup. Cost **207.5 KB gz to 207.8 KB gz**. |
| 2026-10-29 | T-077: **a stat with no API becomes a studio collection.** CSES publishes an HTML page and nothing else, so its solved count cannot be fetched and must not be scraped (D32) — it is now a row in `stats` that the owner types, and the same row covers AtCoder, CodeChef or anything else they would rather type than have an adapter written for. Three choices worth keeping: the value is **text, not a number**, because "Top 5%" is as valid a hand-entered figure as "612"; an **empty value renders no card at all**, which is how this ships without inventing a count and means the card simply appears the day the number is typed; and a platform is shown **once** — as a card when it has a figure, as a profile pill when all it has is a link — so T-140's "the same link twice" problem cannot come back. The card carries **"entered by hand" in the exact slot where a fetched card carries its freshness line**: same place, opposite claim, so a reader who has learnt where provenance lives finds it either way and a typed figure can never be mistaken for a live one. `otherProfiles` leaves `content/platforms.ts`, which now holds only handles that drive a fetch, because an adapter is code and every other link is data (section 19). Verified both states on the production build: empty value → pill, no card, one CSES link; value typed → card with the figure and "checked October 2026", still one CSES link. |
| 2026-10-29 | T-158, the owner on two background gestures. **Chapter 1's was a pitch** — a centre circle inside a boundary box — sitting behind the paragraph where he introduces himself, and **chapter 2's was a formation of dots** behind a chapter about languages and frameworks. Neither says anything about its chapter, which is what section 7's rule requires, so they are now a **person with a signature** and a **toolbox**: the drawing follows the chapter, not the football pun in its eyebrow. The pitch went where football is actually the subject, and **that turned out to be broken**: the football room was drawing *two* pitches at ninety degrees to each other, a `PitchLines` gesture with a vertical halfway line over three CSS borders describing a vertical pitch with goals top and bottom, while the formation itself is plotted with the keeper at the bottom. `PitchLines` gained a **`pitch` variant** — one vertical pitch at the real ratios of 105m by 68m, stretched to exactly the box the players are positioned in so the keeper stands in the goal at every width — and the CSS borders are gone. It is **straight lines and spots only** when stretched, because `preserveAspectRatio="none"` squashes the drawing to its container and a circle would become a visibly wrong ellipse, so the centre circle appears only at true proportions. The hero and the project thumbnails keep the minimal `markings` variant. |
| 2026-10-29 | T-159 finishes what T-158 started, on the two chapters that still carried a football pun instead of their subject. **Featured projects** was a corner arc and a ball curling into the box; it is now **a window** — frame, bar and three dots — because that is what a built thing looks like and every visitor reads it without being told. **Problem solving** was brackets and a rating line, which was not wrong but sat behind a chapter that already draws a real rating chart as content, so the background was saying the same figure twice; it is now **a graph**, five nodes and their edges, which is what the chapter is actually about. In **"Off the pitch"** the ball is gone at the owner's request: a circle with a pentagon inside it read as "a circle with a diamond in it", which is a fair description of it at that size and opacity, and football is not lost because the chapter's own room card carries a drawn football large enough to be one. What is left is the shape the owner singled out — **a line with a dot at each end** — now the deliberate vocabulary of four motifs: the journey's road and stations, the problem-solving graph, the knight's move and the projects window's dots. The other four stay outline shapes, because a toolbox made of nodes would be a puzzle rather than a toolbox. |
| 2026-10-29 | T-160: **the CV viewer's "full screen" button did nothing, and the reason was that it was never a full-screen button.** It carried `Maximize2`, which is the universal full-screen mark, but it was labelled "Fit to width" and its action was "set the zoom to 100%" — and 100% is the state the viewer opens in, so pressing it changed nothing whatsoever. Two faults in one control: an icon that promised what the code never did, and an action that was a no-op in its own default state. **Real full screen now lives in the viewer's header**, where it covers images as well as PDFs and takes the title, Download and Close into full screen with the document; it is **not rendered where `requestFullscreen` is unavailable** (Safari on iPhone), because the whole lesson here is that a button which cannot act should not be drawn. Esc in full screen leaves full screen without also closing the document, via a capture-phase guard, since `useDialog` listens in the bubble phase. **The percentage is now the reset in both modes**, rendered as a button only while there is something to reset — no dead control, and no greyed-out one on open either. The image view gained that reset outright: it had none, so a reader who had zoomed in could only get back by finding the double-click, which is a gesture, not a control, and is unavailable from a keyboard. |
| 2026-10-29 | T-161, the owner: the design and multimedia room's lines are no good, and the site has "a lot of white" that makes it look like it has no CSS. Both were real. **`RoomPanel` drew football pitch markings behind every room's hero** and behind every post card with no cover, so the design room opened on a pitch — the same meaningless-gesture problem section 7 already rules on, missed because the hero is shared by all four rooms. Both are gone; each room's own twist is the decoration it needs, and the football room keeps the real pitch it got in T-158. **The white was a measurement, not a feeling**: `--page` was `#F4F8FD` against a `#FFFFFF` `--surface`, a contrast of **1.066**, so a card was not quite a different colour from the page and nothing read as a card. Dark mode measured **1.204** for the same pair, which is exactly why that half was never the complaint. The light page is now `#E8EFF8` (**1.158**, the same register as dark), and `--tint` and `--line` moved with it or they would have been swallowed — the old tint measured 1.054 against the new page. Fixing it **at the token layer corrected all 27 `bg-surface` panels at once** with no component churn, which is section 17's second question answered properly; a shadow on each would have been 27 edits, a contradiction of section 5's "no heavy shadows", and a thing to keep in sync for ever. Every token was re-measured as text afterwards and all five still clear 4.5. The contest table also gained a **filled header row**, because it was white from its first row to its last and the column names read as another line of data. |
| 2026-10-29 | T-162, the owner: *"what about changing the white to something like a very very light blue — a blue that looks like white?"* The right instinct, and worth doing: `#FFFFFF` was the one colour on a blue-themed site that came from nowhere in the palette. `--surface` is now **`#FBFDFF`**. A tinted surface spends the separation T-161 had just bought, so `--page` went a step deeper to **`#E4ECF7`** to pay for it, and the pair measures **1.190** — better than T-161's 1.158 and level with dark's 1.204. `--surface` against pure `#FFFFFF` is **1.020**, which had to be checked because D34's brand tiles are literally `bg-white`: at that distance they read as the same white rather than as a mistake. **The re-measure found a live defect T-161 had introduced**: deepening `--tint` dropped success and danger on it to 4.39 and 4.38, under section 13's 4.5, and the studio's delete button put danger text on exactly that with `hover:bg-tint`. **No tint can satisfy both constraints** — lighten it until dark green clears 4.5 and it stops separating from a tinted page at all (1.043) — so the limit is now written into §5 as a rule (`--tint` carries ink and muted only) and the button uses the underline §13 already prescribes for a hover on a light background. Also corrected a stale comment in `globals.css` still quoting the *original* palette's success and danger ratios. |
| 2026-10-29 | T-102: **the share card and the favicon are generated, not committed.** Both are built from `content/data/profile.json` through `next/og`, so renaming yourself in the studio renames the card in a chat, the tab in a browser and the result in a search together; a PNG in `/public` would have gone stale the first time the title changed, silently, in the one place nobody looks at deliberately. The stock `favicon.ico` is **deleted** — 15 KB of Next.js logo claiming the site was a framework demo, and an `.ico` outranks a generated `icon`. Two documented exceptions came with it. `lib/ogColors.ts` **repeats five palette hexes**, which section 5 forbids everywhere else, because Satori has no stylesheet and `var(--board)` resolves to nothing there; one file means one copy to keep in step rather than two. And **no custom font is loaded**: Satori cannot read `next/font`'s output, so Sora would mean fetching a font over the network during every build, which is a build that can fail for a reason unrelated to the code, to set the typeface on an image nobody opens on purpose. **`lib/siteUrl.ts` is now the only place the host is decided**, resolving the configured value, then `VERCEL_PROJECT_PRODUCTION_URL`, then localhost — deliberately **not** `VERCEL_URL`, which is the single immutable deployment and would point every canonical link at a build hash. Also corrected a one-word drift: `content/profile.ts` said "Software **Engineer** & Competitive Programmer" directly under a comment claiming section 12 fixed it, and section 12 says **Developer**. **T-101 is `blocked`, not done**: its measurable half is in section 14 already (207.8 KB gz initial JavaScript, of which ~170 KB is the framework floor, which is why the original "120 KB total" target was replaced with the floor plus 40 KB of our own), and Lighthouse, LCP and CLS need a browser against the deployed site, so they wait for T-114. |
