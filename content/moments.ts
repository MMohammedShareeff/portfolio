// The moments live in content/data/moments.json and are added in the editor.
import data from "./data/moments.json";
import { asset } from "@/lib/asset";

export type Moment = {
  id: string;
  type: "Award" | "Achievement" | "Certificate" | "Competition" | "Activity" | "Volunteering";
  title: string;
  org: string;
  /** ISO date. */
  date: string;
  /** Photo of the moment itself, not the document. */
  photo?: string;
  certificate?: {
    /** The full document in /public/certificates. */
    file: string;
    kind: "pdf" | "image";
    /** Small preview, shown as the tilted polaroid. */
    thumb?: string;
  };
  credentialUrl?: string;
  /** Short story. */
  moment?: string;
  /** One personal line, in the handwritten font. */
  memory?: string;
  skills: string[];
  featured?: boolean;
  hidden?: boolean;
};

// A JSON import widens every string, so a union like `type` cannot survive it. The cast is paid for
// by the schema: the editor checks it before publishing and `pnpm check:content` on every build.
export const moments: Moment[] = (data as (Omit<Moment, "skills"> & { skills?: string[] })[])
  .filter((moment) => !moment.hidden)
  .map((moment) => ({
    ...moment,
    skills: moment.skills ?? [],
    photo: moment.photo ? asset(moment.photo) : undefined,
    certificate: moment.certificate
      ? {
          ...moment.certificate,
          file: asset(moment.certificate.file),
          thumb: moment.certificate.thumb ? asset(moment.certificate.thumb) : undefined,
        }
      : undefined,
  }));

/** The featured ones, then the newest. */
export const featuredFirst: Moment[] = [...moments].sort(
  (a, b) =>
    Number(b.featured ?? false) - Number(a.featured ?? false) || b.date.localeCompare(a.date),
);
