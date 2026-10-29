/**
 * What the content studio can edit (T-121, CLAUDE.md section 19).
 *
 * This file is the single description of every editable collection and field. Three things read it:
 *
 *   - the studio form, which renders a control per field;
 *   - the API route, which validates a save against it;
 *   - `scripts/check-content.mjs`, which validates the committed JSON on every build.
 *
 * So a new field is added here once, and all three follow. Keep this file plain data with no
 * imports: Node runs it directly (type stripping) from the check script, which rules out path
 * aliases, JSX and anything that needs a transform.
 */

export type FieldKind =
  /** One line of text. */
  | "text"
  /** Several lines, one value. */
  | "textarea"
  /** Several lines, each blank-line-separated block becoming one array entry. */
  | "paragraphs"
  /** ISO date, "2025-11-15". */
  | "date"
  /** Year and month, "2026-10". */
  | "month"
  /** One of `options`. */
  | "select"
  /** Array of short strings, edited as chips. */
  | "chips"
  | "checkbox"
  | "number"
  /** A link: http(s), mailto, or a path inside the site. */
  | "url"
  /** A path in /public, uploaded through the studio. Images get a preview. */
  | "image"
  /** Several image paths in order, e.g. a project gallery. */
  | "images"
  | "file"
  /** A nested object, e.g. a moment's certificate. */
  | "group"
  /** An array of nested objects, e.g. a project's results. */
  | "list";

/** Where an uploaded file is written. Each one maps to a folder in /public. */
export type UploadTarget =
  "certificate" | "moment-photo" | "project-cover" | "post-cover" | "profile-photo" | "cv";

export type Field = {
  name: string;
  label: string;
  kind: FieldKind;
  help?: string;
  required?: boolean;
  placeholder?: string;
  /** `select` only. */
  options?: readonly string[];
  /** `image` and `file` only: which /public folder an upload goes to. */
  upload?: UploadTarget;
  /** `group` and `list` only. */
  fields?: readonly Field[];
  /** `group` only: the whole object may be absent, e.g. a moment with no certificate. */
  optional?: boolean;
  /** `chips` only: suggestions offered while typing, gathered from the other records. */
  suggestFrom?: "self";
};

export type Collection = {
  name: string;
  /** Sidebar wording. */
  title: string;
  /** "moment", used in "New moment" and "Delete this moment?". */
  singular: string;
  description: string;
  /** Relative to the project root. */
  file: string;
  /** A single object rather than an array, like the profile. */
  single?: boolean;
  /** The field that has to be unique, and that names the record's files. */
  idField?: string;
  /** The field shown as the record's name in the list. */
  titleField: string;
  /** Extra fields shown under the title in the list. */
  metaFields?: readonly string[];
  fields: readonly Field[];
};

const MOMENT_TYPES = [
  "Award",
  "Achievement",
  "Certificate",
  "Competition",
  "Activity",
  "Volunteering",
] as const;

const JOURNEY_TYPES = ["Education", "Experience", "Activity", "Volunteering"] as const;

const ROOM_IDS = ["football", "chess", "puzzles", "design"] as const;

const SOCIAL_IDS = ["email", "github", "linkedin", "codeforces"] as const;

/** Mirrors `SkillGroup["icon"]`, which the Toolkit section resolves to a lucide icon. */
const SKILL_ICONS = ["code", "layers", "database", "palette"] as const;

/**
 * The accent a toolkit card can wear (T-139).
 *
 * **Names, never hex values.** The owner asked to colour a card; the choice is from the palette
 * rather than a colour picker, so a card cannot arrive in a colour that fails contrast or fights
 * the rest of the page (CLAUDE.md sections 5 and 17). Each one is paired with a readable foreground
 * in `Toolkit.tsx`, measured in both themes.
 */
const SKILL_ACCENTS = ["none", "gold", "board", "navy", "green", "red"] as const;

const moments: Collection = {
  name: "moments",
  title: "Moments",
  singular: "moment",
  description:
    "Certificates, awards, competitions and volunteering. Chapter 6 shows the first three; the rest live in the moments panel.",
  file: "content/data/moments.json",
  idField: "id",
  titleField: "title",
  metaFields: ["type", "org", "date"],
  fields: [
    {
      name: "id",
      label: "Id",
      kind: "text",
      required: true,
      help: "Lower case, words joined by hyphens. It is the link to this moment, so changing it breaks any link already shared.",
      placeholder: "regional-finals",
    },
    { name: "type", label: "Type", kind: "select", required: true, options: MOMENT_TYPES },
    { name: "title", label: "Title", kind: "text", required: true },
    {
      name: "org",
      label: "Organisation",
      kind: "text",
      required: true,
      help: "Who gave it, ran it or hosted it.",
    },
    { name: "date", label: "Date", kind: "date", required: true },
    {
      name: "photo",
      label: "Photo of the moment",
      kind: "image",
      required: true,
      upload: "moment-photo",
      help: "The moment itself, not the document. At most 1600px wide.",
    },
    {
      name: "certificate",
      label: "Certificate",
      kind: "group",
      optional: true,
      help: "The document itself, opened full size in the viewer. Leave it out for a moment with no certificate.",
      fields: [
        { name: "file", label: "File", kind: "file", required: true, upload: "certificate" },
        {
          name: "kind",
          label: "Kind",
          kind: "select",
          required: true,
          options: ["pdf", "image"],
          help: "Set from the file when you upload one.",
        },
        {
          name: "thumb",
          label: "Thumbnail",
          kind: "image",
          required: true,
          upload: "certificate",
          help: "The small image shown as the tilted polaroid. At most 400px wide.",
        },
      ],
    },
    {
      name: "credentialUrl",
      label: "Verification link",
      kind: "url",
      help: "Shown as “Verify credential” in the viewer, when there is one.",
    },
    {
      name: "moment",
      label: "The moment",
      kind: "textarea",
      required: true,
      help: "Two or three sentences of story.",
    },
    {
      name: "memory",
      label: "The memory",
      kind: "text",
      required: true,
      help: "One personal line. Shown in the handwritten font.",
    },
    {
      name: "skills",
      label: "Skills gained",
      kind: "chips",
      required: true,
      suggestFrom: "self",
    },
    {
      name: "featured",
      label: "Featured",
      kind: "checkbox",
      help: "The large moment at the top of the moments panel.",
    },
  ],
};

const projects: Collection = {
  name: "projects",
  title: "Projects",
  singular: "project",
  description:
    "The project cards in chapter 3 and the whole case study behind each one (D29: fields, not MDX).",
  file: "content/data/projects.json",
  idField: "slug",
  titleField: "title",
  metaFields: ["type", "summary"],
  fields: [
    {
      name: "slug",
      label: "Slug",
      kind: "text",
      required: true,
      help: "Also the name of the MDX case study file and the link to the panel.",
      placeholder: "matchday-stats",
    },
    { name: "title", label: "Title", kind: "text", required: true },
    {
      name: "type",
      label: "Type",
      kind: "text",
      required: true,
      help: "The small handwritten label on the card, e.g. “Web app”.",
    },
    { name: "summary", label: "One-line description", kind: "textarea", required: true },
    { name: "stack", label: "Tech", kind: "chips", required: true, suggestFrom: "self" },
    { name: "repoUrl", label: "Repository", kind: "url", required: true },
    { name: "demoUrl", label: "Live demo", kind: "url" },
    {
      name: "cover",
      label: "Cover image",
      kind: "image",
      required: true,
      upload: "project-cover",
    },
    {
      name: "role",
      label: "Role",
      kind: "text",
      required: true,
      help: "Shown in the scoreboard row, e.g. “Solo developer”.",
    },
    { name: "timeline", label: "When", kind: "text", required: true, placeholder: "2026" },
    {
      name: "team",
      label: "Team",
      kind: "text",
      required: true,
      help: "“Just me” is a perfectly good answer.",
    },
    {
      name: "results",
      label: "Results",
      kind: "list",
      help: "The scoreboard numbers on the card and in the case study.",
      fields: [
        { name: "label", label: "Label", kind: "text", required: true },
        { name: "value", label: "Value", kind: "text", required: true },
      ],
    },
    {
      name: "problem",
      label: "The problem",
      kind: "paragraphs",
      required: true,
      help: "What was wrong before this existed. One paragraph per block.",
    },
    {
      name: "plan",
      label: "The game plan",
      kind: "list",
      help: "The steps of the approach, drawn as the play-arrow flowchart. Two to four work best.",
      fields: [
        { name: "title", label: "Step", kind: "text", required: true },
        { name: "detail", label: "What it means", kind: "textarea", required: true },
      ],
    },
    {
      name: "plays",
      label: "Key plays",
      kind: "list",
      help: "The three features worth showing off.",
      fields: [
        { name: "title", label: "Feature", kind: "text", required: true },
        { name: "detail", label: "What it does", kind: "textarea", required: true },
      ],
    },
    {
      name: "learned",
      label: "What I learned",
      kind: "paragraphs",
      required: true,
      help: "The honest version. One paragraph per block.",
    },
    {
      name: "gallery",
      label: "Gallery",
      kind: "images",
      upload: "project-cover",
      help: "Screenshots, opened full size in the document viewer.",
    },
  ],
};

const posts: Collection = {
  name: "posts",
  title: "Posts",
  singular: "post",
  description: "The hobby room posts, shown in the training ground and inside each room.",
  file: "content/data/posts.json",
  idField: "slug",
  titleField: "title",
  metaFields: ["room", "tag", "date"],
  fields: [
    { name: "slug", label: "Slug", kind: "text", required: true },
    { name: "title", label: "Title", kind: "text", required: true },
    { name: "room", label: "Room", kind: "select", required: true, options: ROOM_IDS },
    {
      name: "tag",
      label: "Tag",
      kind: "text",
      required: true,
      help: "Football posts use Match analysis, Stats or Opinion.",
    },
    { name: "date", label: "Date", kind: "date", required: true },
    {
      name: "excerpt",
      label: "Description",
      kind: "textarea",
      required: true,
      help: "One line, shown on the card before anyone opens the post.",
    },
    {
      name: "cover",
      label: "Cover image",
      kind: "image",
      upload: "post-cover",
      help: "Optional. Without one the card shows a chalk board instead.",
    },
    {
      name: "body",
      label: "The post",
      kind: "paragraphs",
      required: true,
      help: "The full read, one paragraph per block (D29: a field, not an MDX file).",
    },
  ],
};

const journey: Collection = {
  name: "journey",
  title: "Journey",
  singular: "entry",
  description: "The timeline in chapter 5: education, experience, activities and volunteering.",
  file: "content/data/journey.json",
  idField: "id",
  titleField: "title",
  metaFields: ["year", "place", "type"],
  fields: [
    { name: "id", label: "Id", kind: "text", required: true },
    {
      name: "year",
      label: "Year",
      kind: "text",
      required: true,
      help: "Shown in the handwritten font. A range like “2023–24” is fine.",
    },
    { name: "title", label: "Title", kind: "text", required: true },
    { name: "place", label: "Place", kind: "text", required: true },
    { name: "type", label: "Type", kind: "select", required: true, options: JOURNEY_TYPES },
    { name: "description", label: "Description", kind: "textarea", required: true },
  ],
};

const skills: Collection = {
  name: "skills",
  title: "Toolkit",
  singular: "card",
  description: "The four cards in chapter 2 and the chips on them.",
  file: "content/data/skills.json",
  idField: "id",
  titleField: "title",
  metaFields: ["icon"],
  fields: [
    { name: "id", label: "Id", kind: "text", required: true },
    { name: "title", label: "Card title", kind: "text", required: true },
    { name: "icon", label: "Icon", kind: "select", required: true, options: SKILL_ICONS },
    {
      name: "accent",
      label: "Accent",
      kind: "select",
      options: SKILL_ACCENTS,
      help: "The colour of this card's icon tile. From the palette, so it reads correctly in both light and dark.",
    },
    { name: "skills", label: "Skills", kind: "chips", required: true, suggestFrom: "self" },
  ],
};

/**
 * Figures from a platform with no API, typed rather than fetched (D32, T-077).
 *
 * This is the studio-editable home for "a stat nobody can fetch". CSES is the first; AtCoder or
 * CodeChef can join it without an adapter, and without a commit, which is the test section 19 sets
 * for every list on the site.
 */
const stats: Collection = {
  name: "stats",
  title: "Hand-entered stats",
  singular: "stat",
  description:
    "A number from a platform with no API, typed by you. Shown in chapter 4 as a card marked 'entered by hand', never with a live dot. Leave the value empty and the platform is shown only as a link.",
  file: "content/data/stats.json",
  idField: "id",
  titleField: "label",
  metaFields: ["value"],
  fields: [
    { name: "id", label: "Id", kind: "text", required: true, placeholder: "cses" },
    { name: "label", label: "Platform", kind: "text", required: true, placeholder: "CSES" },
    {
      name: "value",
      label: "The figure",
      kind: "text",
      // Deliberately optional and deliberately text: empty means "not filled in yet" and renders
      // no card rather than a zero, and "Top 5%" is as valid a hand-entered figure as "612".
      help: 'Text, so "Top 5%" works as well as a number. Leave it empty until you have one: an empty stat shows no card, only the link.',
    },
    {
      name: "note",
      label: "What it counts",
      kind: "text",
      placeholder: "problems solved",
    },
    { name: "url", label: "Profile link", kind: "url" },
    {
      name: "updated",
      label: "Last checked",
      kind: "month",
      help: "Shown beside the figure, so its age is never implied.",
    },
  ],
};

const profile: Collection = {
  name: "profile",
  title: "Profile",
  singular: "profile",
  description:
    "Name, tagline, about, contact details and the CV. The job title and the moments subtitle are fixed in code and cannot be edited here.",
  file: "content/data/profile.json",
  single: true,
  titleField: "name",
  fields: [
    { name: "name", label: "Name", kind: "text", required: true },
    {
      name: "initials",
      label: "Monogram",
      kind: "text",
      required: true,
      help: "Two letters, shown in the nav circle and the favicon.",
    },
    { name: "tagline", label: "Tagline", kind: "textarea", required: true },
    {
      name: "about",
      label: "About",
      kind: "paragraphs",
      required: true,
      help: "One paragraph per block, separated by a blank line.",
    },
    { name: "photo", label: "Photo", kind: "image", required: true, upload: "profile-photo" },
    {
      name: "photoNote",
      label: "Photo note",
      kind: "text",
      required: true,
      help: "The handwritten note beside the photo.",
    },
    {
      name: "interests",
      label: "Interests",
      kind: "chips",
      // Not required since T-154: the hero's dashed pills were removed, so nothing renders this
      // today. The field and the data are kept rather than deleted, because they are the owner's
      // content and the four rooms in chapter 7 are the same four interests.
      help: "Not shown on the page at the moment. The tagline names these interests in a sentence, and chapter 7 is built from the same four.",
    },
    { name: "availability", label: "Availability line", kind: "text", required: true },
    {
      name: "socials",
      label: "Contact details",
      kind: "list",
      help: "Each one gets a copy button in the contact chapter.",
      fields: [
        { name: "id", label: "Kind", kind: "select", required: true, options: SOCIAL_IDS },
        { name: "label", label: "Label", kind: "text", required: true },
        {
          name: "value",
          label: "Shown and copied",
          kind: "text",
          required: true,
          help: "What a visitor reads and copies, e.g. github.com/yourhandle.",
        },
        { name: "href", label: "Link", kind: "url", required: true },
      ],
    },
    {
      name: "cv",
      label: "CV",
      kind: "group",
      fields: [
        { name: "file", label: "PDF", kind: "file", required: true, upload: "cv" },
        {
          name: "thumb",
          label: "First page thumbnail",
          kind: "image",
          // Optional (T-153): exporting the PDF and cropping its first page are two jobs, and
          // leaving this empty shows a document tile rather than a preview of the wrong document.
          upload: "cv",
          help: "Optional. Shown on the CV preview card, at most 400px wide. Leave it empty and the card shows a document icon instead.",
        },
        {
          name: "updated",
          label: "Updated",
          kind: "month",
          required: true,
          help: "Shown as “updated October 2026”.",
        },
      ],
    },
  ],
};

export const collections: readonly Collection[] = [
  moments,
  projects,
  posts,
  journey,
  skills,
  stats,
  profile,
];

export function collectionByName(name: string): Collection | undefined {
  return collections.find((collection) => collection.name === name);
}

/** Where an upload target writes, relative to /public. */
export const uploadFolders: Record<UploadTarget, string> = {
  certificate: "certificates",
  "moment-photo": "images/moments",
  "project-cover": "images/projects",
  "post-cover": "images/posts",
  "profile-photo": "images",
  cv: "cv",
};

export const uploadExtensions: Record<UploadTarget, readonly string[]> = {
  certificate: [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".avif"],
  "moment-photo": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  "project-cover": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  "post-cover": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  "profile-photo": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  cv: [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".avif"],
};

/** 12 MB. A certificate scan or a CV has no business being larger. */
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
