# CLAUDE.md: "The Strategist" portfolio

This file is the source of truth for building this portfolio. Read it fully before writing code, and follow the decisions here. If a change is needed, update this file in the same change and add a line to the **Decision log** at the bottom.

**Work is planned in `TICKETS.md`.** Before doing any task, open TICKETS.md, follow its "How to work through the tickets" instructions, and keep each ticket's status up to date.

**Design mockups are in the `/mockups` folder** (exported from Google Stitch). Look at the matching mockup before building any section or panel (section 15).

---

## 1. Project overview

- **Owner:** Mohammed Shareef.
- **Title:** Software Engineer, editable in the editor (2026-12-24).
- **Tagline:** "Software developer and competitive programmer with interests in football, chess, puzzles and design."
- **Who it's for:** recruiters, internship and job applications, freelance clients, and anyone the owner sends it to. The goal is for visitors to **get in touch** or **download the CV**.
- **Focus:** programming (projects, skills, competitive programming) is the main story. Hobbies are a secondary, fun chapter.
- **Language:** English only. Left-to-right layout.

## 2. Core decisions (do not change without updating the decision log)

**D39 replaces D1, D2, D4, D5, D30, D31, D33 and D35.** D36 replaced D24, D25, D27 and D28. Those rows
stay for the reasoning, not as rules.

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
| D36 | Hosting (replaces D24, D25, D27, D28) | **GitHub Pages, exported as static files.** The owner's choice, 2026-12-24. No server, database, API route or image optimizer. The editor commits to the repository from the owner's browser through the GitHub API, `.github/workflows/deploy.yml` rebuilds, and stats are fetched before each build and every six hours. |
| D37 | Sections are data | **The page's sections live in `content/data/sections.json`**: order, titles, menu names, hiding, and the owner's own sections (kind `custom`). A section whose list is empty leaves the page by itself. Hobby rooms and links are data too, and posts have their own address, `#post-{slug}`. |
| D38 | Only true content | **Nothing invented about the owner ships.** The starter content comes from his CV; anything unknown is left out until he writes it in the editor. |
| D39 | Visual identity (replaces D1, D2, D4, D5, D30, D31, D33, D35) | **Separate pages, two fonts, one idea: the climbing line.** The owner approved this design on 2026-12-25. Each project, post and hobby has a real address; the chalk drawings and handwritten font are gone; football appears only where it belongs; stats are part of the built page. |

## 3. Tech stack

Next.js App Router with TypeScript, exported as static files; Tailwind CSS v4 with CSS-variable
tokens; next-themes; lucide-react plus `components/icons/brand.tsx` for the brand marks; react-pdf for
the document viewer. Animation is CSS only, with no animation library. Package manager: pnpm.

## 4. Folder structure

```
/app
  (site)/               # every public page, inside the shared top bar and footer
    page.tsx  projects/  projects/[slug]/  problem-solving/  about/  certificates/
    posts/  posts/[slug]/  hobbies/[id]/  [page]/   # [page] = the owner's own pages
  studio/page.tsx       # the private editor (section 19)
  og.png/  icon-64.png/ # generated images
  not-found.tsx  error.tsx  sitemap.ts  robots.ts  fonts/
/components
  brand/  layout/  projects/  problems/  about/  posts/  rooms/  ui/  icons/  studio/
/content                # typed modules over data/*.json, which the editor writes
/lib                    # stats/, studio/, asset, pageMeta, documents, hooks
/scripts                # stats fetch, content check, pdf.js assets, tests
/styles/globals.css     # tokens and motion
/mockups                # the first design, history only
```

## 5. Design tokens

All of them live in `styles/globals.css`, each with a light and a dark value. Never write a hex in a
component; `lib/ogColors.ts` is the one exception, because generated images have no stylesheet.

- **Blue leads:** `--board` (page tops), `--deep` (under the climbing line), `--navy` and `--foot`
  (dark bands), `--tint`, `--line`, `--page`, `--surface`.
- **Gold points at one thing at a time:** the main button, the current page, the latest point on the
  line, the largest number. Never gold text on a light background: it fails contrast.
- **`--band`** is the one loud band on a page. Gold in light mode, blue with a gold number in dark.
- **Two fonts:** Sora for headings and numbers, Manrope for text. No handwritten font.
- **Text sizes:** `display`, `title`, `h2`, `h3`, `h4`, `lead`, `body`, `ui`. Nothing under 15px except
  labels inside drawings.
- **Shape:** cards 20px, buttons 10px, no shadows, no borders around cards. Content is 1120px wide
  through `.wrap`; reading text 40rem.

## 6. Pages

| Address                 | What it holds                                                                 |
| ----------------------- | ----------------------------------------------------------------------------- |
| `/`                     | Hero with the climbing line, selected projects, solved count, journey, skills, hobbies, contact |
| `/projects/`            | Every project; `/projects/{slug}/` is the case study                          |
| `/problem-solving/`     | Codeforces numbers, latest contests, coaching, links to solutions             |
| `/about/`               | Story, experience, skills, certificates, hobbies                              |
| `/certificates/`        | Every certificate, award and moment                                           |
| `/posts/`               | Every post; `/posts/{slug}/` is one                                           |
| `/hobbies/{id}/`        | One hobby                                                                     |
| `/{id}/`                | A section the owner made and gave its own page                                |
| `/studio/`              | The private editor                                                            |

Order, titles, menu names and hiding come from `content/data/sections.json` (D37). An empty list
leaves the page and the menu. A route with nothing to show builds one `_none` page, because a static
export refuses an empty dynamic route (`lib/pageMeta.ts`). `OldLinks` sends the first design's hash
links (`#project-x`, `#room-x`, `#post-x`) to their pages.

## 7. Key components

- **Mark** (`brand/Mark`): an M drawn as a climbing line that ends on a gold point.
- **Climb** (`brand/Climb`): the owner's real Codeforces history. It is data, never decoration:
  the figures beside it come from the same numbers.
- **PageTop**: the blue band with the page's name. **Foot**: contact and links, on every page.
- **ProjectFact**: a project's cover, or its first result set very large.
- **Football stays small:** the board on the football page, and the "Offside" 404. Nowhere else.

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

It opens from "Read my CV" in the hero, from a certificate or photo card, and from project and design
pictures. Files stay in `/public`; the full file loads only when the viewer opens.

## 8. Loading

Pages are plain HTML and read without JavaScript. The document viewer and pdf.js load when first
opened. Images are lazy except the hero photo.

## 9. Motion

CSS only, and each one says something:

- **Climb:** the line draws once and the figures follow.
- **Arrive:** blocks below the fold rise 14px, once, as they reach the screen (`RevealOnScroll`).
  Nothing is hidden unless the script runs, and a block that was jumped over counts as arrived.
- **Hover:** cards lift 3px and arrows move 4px.
- **Theme:** the new theme spreads out from the switch.

Every one is off under `prefers-reduced-motion`, with everything visible.

## 10. Theme (light and dark)

`next-themes` with a class on `<html>`. It follows the system until the visitor chooses.

## 11. Live stats

**Since D36 and D39:** `scripts/fetch-stats.mjs` saves the numbers to `public/data/stats` before each
build, the workflow rebuilds every six hours, and `lib/stats/read.ts` reads them into the page. The
browser never fetches them, and a missing file falls back to `content/platforms.ts`. Below, anything
about an API route, cache windows or refreshing in place is history; the adapters still apply.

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
- Use sentence case for buttons and labels. Copy is short, warm and first-person ("I build…").
- Never invent content about the owner (D38).
- This text is the owner's own. It is editable in the editor; do not reword it in code:
  - Moments subtitle: "It's not about the certificates themselves. It's about the moments, the memories, and the skills I gained along the way."

## 13. Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `section` with `aria-labelledby`, `footer`), and a
  **"Skip to content"** link as the first focusable thing on the page, so a keyboard user gets past
  the menu in one key (WCAG 2.4.1).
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

## 15. Design references

The design the owner approved on 2026-12-25 is what the site shows now (D39). `/mockups` holds the
first, one-page design and is history: do not build from it.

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

- Reuse what is there: `PageTop`, `Split`, `Button`, `TextLink`, `ProjectFact`, `CustomBlock`.
- Prefer the simplest version, and the conventions a visitor already knows.
- Check light and dark, at 390px and 1280px, before calling anything done.

**Don't**

- Hard-code colours, or use any outside the palette.
- Add decoration that says nothing, or eyebrow labels above headings.
- Use real club logos, player photos or game-branded card designs (D12).
- Fetch third-party APIs from the browser.

## 18. Open questions (ask the owner)

- Whether his company work may be shown, and how it should be described.
- His certificates, photos and first posts, which he adds in the editor.

## 19. Content editor (`/studio`)

The owner changes content here, on the live site, never by editing code (D23, D36).

- **`lib/studio/schema.ts` describes every collection and field.** The form, the publisher and
  `pnpm check:content` all read it, so a new field is added there once.
- **`lib/studio/github.ts` is the only code that talks to GitHub.** It publishes everything as one
  commit, never forces a push, and stops if the same content changed since it was loaded.
- **The lock is the GitHub key.** The page is public and holds nothing. The key goes to
  api.github.com only, stays in session storage unless "remember me" is ticked, and must never be
  logged, put in a URL or written to the repository.
- **`lib/studio/upload.ts`** scales photos to 1600px and converts them to WebP in the browser.
- A new record's link name follows its title until it is first published, then stays put.
- Data goes through the modules in `/content`, which drop hidden records, fill in missing lists and
  put the base path in front of file paths. Components never import the JSON.

## 20. Deployment and environment

GitHub Pages through `.github/workflows/deploy.yml` (D36). Rules that follow from it:

- **Every path to a file in `/public` goes through `asset()`** (`lib/asset.ts`), because the site is
  served from `/portfolio/`. Hash links need nothing.
- **Generated images need a file extension in their route** (`app/og.png`): Pages picks the type from
  the name.
- No route handler may depend on the request, and nothing may need a server at runtime.
- The variables are listed in `.env.example`; the workflow sets them from the repository itself.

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
| 2026-12-24 | **D36, D37, D38: GitHub Pages, sections as data, and only true content.** The owner chose GitHub Pages over Vercel and asked for a private page to add projects and sections. Sections 1, 12, 19 and 20 were rewritten to match; section 11's route and cache windows, and any older mention of Vercel, Neon or a development-only studio, are history. Also: posts open at their own address, project cards without a cover draw their own play, the hero has one opening move, the theme spreads from its switch, and there is a 404 page, sitemap and JSON-LD. Fixed on the way: the editor's paragraph box ate spaces and new lines, contact links were cut off on phones, and journey cards overlapped there. |
| 2026-12-25 | **D39: the redesign.** The owner asked for a visual identity in the current colours, simpler and more professional, and approved the designs before any code. One long page with side panels became separate pages, so every project can be linked, shared and found by search. Sections 3 to 10, 15, 17 and 18 were rewritten. framer-motion and the MDX packages left the project because nothing used them. |
