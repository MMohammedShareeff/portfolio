# Real files still needed

Every file listed here is a **placeholder** generated while building the site. The layout, the
viewer, the download buttons and the thumbnails all work; what they are showing is not real yet.

Two ways to replace one:

- **Through `/studio`** (preferred, CLAUDE.md section 19). Upload the file in the matching field and
  it is written into the right folder under a safe name, and the content is updated to point at it.
- **By hand.** Drop the file at exactly the path below, keeping the name. Nothing else changes,
  because the content already points there.

Images should be **WebP or AVIF and at most 1600px wide** (CLAUDE.md section 8). PNG and JPEG work;
they are just heavier. If you change a file's extension, the path in the content has to change too,
which is what the studio does for you.

---

## 1. The two that matter most

| What           | Put it here                         | Notes                                                            |
| -------------- | ----------------------------------- | ---------------------------------------------------------------- |
| ~~Your photo~~ | `public/images/profile.png`         | **Done** — real as of 2026-10-28 (779×520, transparent cut-out). |
| **Your CV**    | `public/cv/Mohammed-Shareef-CV.pdf` | PDF. This exact name is what the Download button saves as.       |

**About the photo, if you swap it again.** It is shown in a circle, so it is cropped to a square:
the hero takes the **centre** of a landscape image and the **top** of a portrait one. The current
file has a transparent background, so the circle is filled with white behind it (the same in both
themes — a theme-coloured fill would put the portrait on pale blue in one and deep navy in the
other, and dark hair disappears into the second). The ideal source is **square**, with the subject
centred and a little space above the head, because then nothing is cropped at all.

**If you swap a file and the page still shows the old one**, it is Next's optimized-image cache
on the server, not your browser — a hard reload and a private window both fail to fix it. The dev
server no longer caches these (CLAUDE.md section 16); if it ever happens again, delete
`.next/dev/cache/images` and reload.

The CV's **preview thumbnail** (`public/cv/cv-thumb.png`) is now **optional**. Provide a picture of
the first page, at most 400px wide, if you want the preview; otherwise clear the "First page
thumbnail" field in the studio and the card shows a document tile instead. Do **not** leave the old
placeholder thumbnail beside a real CV — it would preview a document that no longer exists.

## 2. Certificates and their moments

Each moment can have a photo of the moment itself, plus the certificate as a full document and as a
small thumbnail for the tilted polaroid.

| Moment             | Photo                                          | Certificate                                  | Polaroid thumbnail                                 |
| ------------------ | ---------------------------------------------- | -------------------------------------------- | -------------------------------------------------- |
| Regional finals    | `public/images/moments/regional-finals.png`    | `public/certificates/regional-finals.pdf`    | `public/certificates/regional-finals-thumb.png`    |
| Cloud fundamentals | `public/images/moments/cloud-fundamentals.png` | `public/certificates/cloud-fundamentals.png` | `public/certificates/cloud-fundamentals-thumb.png` |
| Hackathon          | `public/images/moments/hackathon.png`          | — (none)                                     | —                                                  |
| Mentoring          | `public/images/moments/mentoring.png`          | — (none)                                     | —                                                  |

These four moments are themselves placeholder text. Add your real ones in the studio and the photos
and certificates go up with them, so there is nothing to put here by hand.

## 3. Project covers

| Project          | Cover                                         |
| ---------------- | --------------------------------------------- |
| Matchday stats   | `public/images/projects/matchday-stats.png`   |
| Contest notebook | `public/images/projects/contest-notebook.png` |
| Pitch planner    | `public/images/projects/pitch-planner.png`    |

All three projects are invented. Your real repositories are on GitHub under
`MMohammedShareeff`; pick the three or four worth a case study and write them in the studio, which
also takes the cover and the gallery images.

## 4. Design room gallery

Six placeholder pieces: `public/images/design/poster-grid.png`, `poster-ring.png`,
`poster-diagonal.png`, `ui-dashboard.png`, `ui-mobile.png`, `edit-timeline.png`. Replace them with
real posters, UI shots or edits, or remove the pieces in the studio if the design room should not
have a gallery yet.

---

## Not a file, but still placeholder content

- The **about paragraphs** in `content/data/profile.json` were written for the build.
- **Hobby room posts** (`content/data/posts.json`) are placeholder titles and excerpts.
- The **journey entries** (`content/data/journey.json`) are placeholder education and experience.

All three are editable in the studio.
