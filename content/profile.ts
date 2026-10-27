// TODO(content): every value here is a placeholder. Replace with the owner's real details
// (CLAUDE.md section 18: real name, handles, photo and CV are still open questions).

export type Social = {
  id: "email" | "github" | "linkedin" | "codeforces";
  label: string;
  /** Shown on the page and copied by the copy button. */
  value: string;
  href: string;
};

export type Cv = {
  file: string;
  thumb: string;
  /** Year and month, used for "updated {month year}". */
  updated: string;
};

export type Profile = {
  name: string;
  initials: string;
  title: string;
  tagline: string;
  about: string[];
  photo: string;
  photoAlt: string;
  photoNote: string;
  interests: string[];
  availability: string;
  socials: Social[];
  cv: Cv;
};

export const profile: Profile = {
  name: "Your Name", // TODO(content)
  initials: "YN", // TODO(content)
  // Fixed by CLAUDE.md section 12. Do not reword.
  title: "Software Developer & Competitive Programmer",
  // Fixed by CLAUDE.md section 1.
  tagline:
    "Software developer and competitive programmer with interests in football, chess, puzzles and design.",
  about: [
    // TODO(content)
    "I build web applications and solve algorithmic problems for sport. Most of my time goes into writing software that people actually use, and into getting faster at turning a hard problem into working code.",
    "Away from the keyboard I follow football closely, play chess, and take apart puzzles. Those habits feed the same instinct: read the position, find the plan, play it out.",
  ],
  photo: "/images/profile.png", // TODO(content): replace with the owner's real photo
  photoAlt: "Portrait of Your Name", // Required wording, CLAUDE.md section 13.
  photoNote: "← that's me!",
  interests: ["Football", "Chess", "Puzzles", "Design"],
  availability: "Open to internships, junior roles and freelance projects",
  socials: [
    // TODO(content)
    { id: "email", label: "Email", value: "you@example.com", href: "mailto:you@example.com" },
    {
      id: "github",
      label: "GitHub",
      value: "github.com/yourhandle",
      href: "https://github.com/yourhandle",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      value: "linkedin.com/in/yourhandle",
      href: "https://www.linkedin.com/in/yourhandle",
    },
    {
      id: "codeforces",
      label: "Codeforces",
      value: "codeforces.com/profile/yourhandle",
      href: "https://codeforces.com/profile/yourhandle",
    },
  ],
  cv: {
    file: "/cv/YourName-CV.pdf", // TODO(content)
    thumb: "/cv/cv-thumb.png", // TODO(content): replace with a WebP thumbnail, max 400px wide
    updated: "2026-10",
  },
};
