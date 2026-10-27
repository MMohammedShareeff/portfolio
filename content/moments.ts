// TODO(content): placeholder moments. Replace with the owner's real awards and certificates.
// The type is fixed by CLAUDE.md section 7.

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

/** Fixed by CLAUDE.md section 12. Do not reword. */
export const momentsSubtitle =
  "It's not about the certificates themselves. It's about the moments, the memories, and the skills I gained along the way.";

export const moments: Moment[] = [
  {
    id: "regional-finals",
    type: "Competition",
    title: "Regional programming contest finalist",
    org: "Contest organiser",
    date: "2025-11-15",
    photo: "/images/moments/regional-finals.png",
    certificate: {
      file: "/certificates/regional-finals.pdf",
      kind: "pdf",
      thumb: "/certificates/regional-finals-thumb.png",
    },
    moment:
      "Five hours, eight problems and one whiteboard between three of us. We solved the geometry problem with twenty minutes left on the clock.",
    memory: "I still remember the exact moment the sample finally matched.",
    skills: ["Algorithms", "Teamwork", "Working under pressure"],
    featured: true,
  },
  {
    id: "cloud-fundamentals",
    type: "Certificate",
    title: "Cloud fundamentals",
    org: "Certifying body",
    date: "2025-06-02",
    photo: "/images/moments/cloud-fundamentals.png",
    certificate: {
      file: "/certificates/cloud-fundamentals.png",
      kind: "image",
      thumb: "/certificates/cloud-fundamentals-thumb.png",
    },
    credentialUrl: "https://example.com/verify/placeholder",
    moment:
      "A month of evenings spent learning how the pieces of a deployment actually fit together, instead of copying commands and hoping.",
    memory: "The first time a deploy failed and I knew exactly why.",
    skills: ["Cloud", "Deployment", "Networking basics"],
  },
  {
    id: "hackathon-winner",
    type: "Award",
    title: "Best technical build",
    org: "University hackathon",
    date: "2026-03-21",
    photo: "/images/moments/hackathon.png",
    moment:
      "Thirty-six hours to build something that worked on stage. Ours did, on the second attempt, which still counts.",
    memory: "We argued about the database schema until 3am. Worth it.",
    skills: ["Rapid prototyping", "Presenting", "Full-stack development"],
  },
  {
    id: "mentoring",
    type: "Volunteering",
    title: "Coding workshop mentor",
    org: "Local community centre",
    date: "2026-05-10",
    photo: "/images/moments/mentoring.png",
    moment:
      "Six Saturdays teaching loops and conditionals to people who had never opened an editor before.",
    memory: "One of them emailed me months later with a game she had built.",
    skills: ["Teaching", "Communication", "Patience"],
  },
];
