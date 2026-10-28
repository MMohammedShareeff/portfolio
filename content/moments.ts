// The moments live in content/data/moments.json and are added through /studio (CLAUDE.md section
// 19). This file owns the `Moment` type (fixed by CLAUDE.md section 7) and the fixed subtitle.
//
// TODO(content): the data is still placeholder. Replace it in the studio, not here.

import data from "./data/moments.json";

export type Moment = {
  id: string;
  type: "Award" | "Achievement" | "Certificate" | "Competition" | "Activity" | "Volunteering";
  title: string;
  org: string;
  /** ISO date. */
  date: string;
  /** Photo of the moment itself, not the document. */
  photo: string;
  certificate?: {
    /** Full resolution original in /public/certificates. */
    file: string;
    kind: "pdf" | "image";
    /** Small preview, shown as the tilted polaroid. */
    thumb: string;
  };
  credentialUrl?: string;
  /** Short story. */
  moment: string;
  /** One personal line, rendered in Caveat. */
  memory: string;
  skills: string[];
  featured?: boolean;
};

/** Fixed by CLAUDE.md section 12. Do not reword. Deliberately not editable in the studio. */
export const momentsSubtitle =
  "It's not about the certificates themselves. It's about the moments, the memories, and the skills I gained along the way.";

// A JSON import widens every string, so a union like `type` cannot survive it. See the note in
// content/profile.ts: the cast is paid for by schema validation on save and by `pnpm check:content`.
export const moments: Moment[] = data as Moment[];
