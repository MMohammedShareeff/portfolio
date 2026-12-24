// The editable values live in content/data/profile.json and are changed through /studio
// (CLAUDE.md section 19). This file owns the type, and owns the two things the studio must not be
// able to reword.
//
// The name, email, links and handles are the owner's real ones (2026-10-28).
// TODO(content): the photo (/images/profile.png), the CV PDF (/cv/Mohammed-Shareef-CV.pdf) and its
// thumbnail are still placeholders, as are the `about` paragraphs. Every file the site is still
// faking is listed with its exact path in ASSETS.md; all of them are replaceable in the studio.

import data from "./data/profile.json";

export type Social = {
  id: "email" | "github" | "linkedin" | "codeforces";
  label: string;
  /** Shown on the page and copied by the copy button. */
  value: string;
  href: string;
};

export type Cv = {
  file: string;
  /**
   * First page as a small image, for the preview card. **Optional** (T-153): producing one is a
   * separate job from exporting the PDF, and a stale thumbnail beside a new CV would preview a
   * document that no longer exists. With no thumbnail the card shows a document tile instead
   * (`components/ui/CvThumb.tsx`).
   */
  thumb?: string;
  /** Year and month, used for "updated {month year}". */
  updated: string;
};

/** What the studio can edit. */
export type ProfileData = {
  name: string;
  initials: string;
  tagline: string;
  about: string[];
  photo: string;
  photoNote: string;
  interests: string[];
  availability: string;
  socials: Social[];
  cv: Cv;
};

export type Profile = ProfileData & {
  /** Fixed by CLAUDE.md section 12. */
  title: string;
  /** Required wording, CLAUDE.md section 13. */
  photoAlt: string;
};

// A JSON import is typed structurally, so "email" arrives as `string` and a union can never be
// inferred from it. The cast is the one place that widening is accepted, and it is why every save
// is validated against lib/studio/schema.ts and why `pnpm check:content` validates the committed
// files on every build.
const profileData = data as ProfileData;

export const profile: Profile = {
  ...profileData,
  // Fixed by CLAUDE.md section 12. Not in the JSON, so it cannot be edited in the studio.
  title: "Software Developer & Competitive Programmer",
  // CLAUDE.md section 13 requires exactly "Portrait of {name}", so it is derived rather than typed.
  photoAlt: `Portrait of ${profileData.name}`,
};
