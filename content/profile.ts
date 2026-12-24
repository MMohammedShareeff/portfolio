// The profile lives in content/data/profile.json and is changed in the editor.
import data from "./data/profile.json";
import { asset } from "@/lib/asset";

export type SocialIconName =
  | "email"
  | "github"
  | "linkedin"
  | "codeforces"
  | "leetcode"
  | "phone"
  | "website"
  | "document"
  | "link";

export type Social = {
  icon: SocialIconName;
  label: string;
  /** Shown on the page and copied by the copy button. */
  value: string;
  href: string;
};

export type Cv = {
  file: string;
  /** First page as a small image. Optional: without it the card shows a document tile. */
  thumb?: string;
  /** Year and month, used for "updated {month year}". */
  updated: string;
};

export type Profile = {
  name: string;
  /** The gold line under the name. */
  title: string;
  initials: string;
  tagline: string;
  about: string[];
  photo: string;
  photoNote: string;
  interests?: string[];
  availability: string;
  socials: Social[];
  cv: Cv;
  /** Always "Portrait of {name}", so it cannot be forgotten. */
  photoAlt: string;
};

const profileData = data as Omit<Profile, "photoAlt">;

export const profile: Profile = {
  ...profileData,
  photo: asset(profileData.photo),
  photoAlt: `Portrait of ${profileData.name}`,
  cv: {
    ...profileData.cv,
    file: asset(profileData.cv.file),
    thumb: profileData.cv.thumb ? asset(profileData.cv.thumb) : undefined,
  },
};

/** Whether a link leaves the site. Mail and phone links must not open an empty tab. */
export function isExternal(href: string): boolean {
  return /^https?:/.test(href);
}
