# Mockup notes

The owner's notes on the Google Stitch designs live in `design.md` in this folder.

## What is actually here

| File | Covers |
|------|--------|
| `light.png` | Home page, light mode. **73 x 1600 px** |
| `dark.png` | Home page, dark mode. **84 x 1600 px** |
| `design.md` | Owner's notes. **Currently empty** |

## These files cannot be used as a reference

Both images are roughly 80 pixels wide. That is a thumbnail of a full mobile page, so no
layout, spacing, type size or component detail can be read from them. Until full-size
exports are added, every section must be built from CLAUDE.md alone, and the ticket report
must say so (TICKETS.md step 3).

## Missing against CLAUDE.md section 15

CLAUDE.md expects one mockup per screen and per theme:
`01-home-desktop-light`, `01-home-desktop-dark`, `01-home-mobile-light`, `01-home-mobile-dark`,
`02-project-panel-*`, `03-training-ground-*`, `04-hobby-room-*`, `05-moments-*`.

Only the two home images exist. Until the rest are exported, build those sections from
CLAUDE.md alone and say so in the ticket report (TICKETS.md step 3).

`code/` is empty: no Stitch HTML/CSS export has been added yet. It is reference only and is
never copied into the app (CLAUDE.md section 15).
