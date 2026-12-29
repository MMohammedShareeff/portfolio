/**
 * What the content studio can edit (T-121, CLAUDE.md section 19).
 *
 * This file is the single description of every editable collection and field. Three things read it:
 *
 *   - the studio form, which renders a control per field;
 *   - the publisher, which refuses to commit anything that does not match it;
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
  | "certificate"
  | "moment-photo"
  | "project-cover"
  | "post-cover"
  | "section-image"
  | "design-piece"
  | "project-video"
  | "design-video"
  | "design-file"
  | "profile-photo"
  | "cv";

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
  /** Filled by the one "add media" box above it, so it has no add button and hides while empty. */
  fromMedia?: boolean;
  /** `image` only: also offer the pictures already in these sibling fields. */
  pickFrom?: readonly string[];
  /** `list` only: entries are long, so each one folds away under its title. */
  folds?: boolean;
  /** `list` only: each entry needs at least one of these fields. */
  oneOf?: readonly string[];
  /** `group` only: the whole object may be absent, e.g. a moment with no certificate. */
  optional?: boolean;
  /** `select` only: friendlier names for options that are short codes. */
  optionLabels?: Readonly<Record<string, string>>;
  /** `select` only: more options, taken from the ids of another collection. */
  optionsFrom?: "rooms";
  /** `text` only: has to be lower-case words joined by hyphens, because it ends up in a link. */
  slug?: boolean;
  /** Only ask for (and only check) this field when a sibling field has this value. */
  showIf?: { field: string; is: string | readonly string[] };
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

/** Every collection of cards has this, so something can be drafted, or rested, without deleting it. */
/** A video, by link or as a file. Used by projects and by the design gallery. */
function videoFields(upload: UploadTarget, poster: UploadTarget): readonly Field[] {
  return [
    { name: "title", label: "Title", kind: "text", required: true },
    {
      name: "link",
      label: "YouTube or Vimeo link",
      kind: "url",
      placeholder: "https://www.youtube.com/watch?v=",
    },
    {
      name: "file",
      label: "Or a video file",
      kind: "file",
      upload,
      help: "MP4 or WebM, up to 25 MB.",
    },
    {
      name: "poster",
      label: "Cover picture",
      kind: "image",
      upload: poster,
      help: "Optional. YouTube videos already have one.",
    },
  ];
}

/** What a gallery can hold, whether it is the whole design gallery or one album in it. */
const GALLERY_FIELDS: readonly Field[] = [
  {
    name: "photos",
    fromMedia: true,
    label: "Pictures",
    kind: "images",
    upload: "design-piece",
    help: "Choose as many as you like at once. They need no titles.",
  },
  {
    name: "videos",
    fromMedia: true,
    label: "Videos",
    kind: "list",
    help: "Each one needs a link or a file. A YouTube link is best for anything longer than a minute.",
    oneOf: ["link", "file"],
    fields: videoFields("design-video", "design-piece"),
  },
  {
    name: "files",
    fromMedia: true,
    label: "Files",
    kind: "list",
    help: "Presentations, brochures, booklets. A PDF opens on the page; PowerPoint and Word files are downloaded.",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "kind", label: "Kind", kind: "text", placeholder: "Presentation" },
      {
        name: "file",
        label: "File",
        kind: "file",
        required: true,
        upload: "design-file",
        help: "PDF, PowerPoint or Word, up to 25 MB.",
      },
      {
        name: "cover",
        label: "Cover picture",
        kind: "image",
        upload: "design-piece",
        help: "Optional. A picture of the first page looks best.",
      },
    ],
  },
  {
    name: "pieces",
    fromMedia: true,
    label: "Pictures with a title",
    kind: "list",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "kind", label: "Kind", kind: "text", required: true, placeholder: "Poster" },
      { name: "file", label: "Image", kind: "image", required: true, upload: "design-piece" },
    ],
  },
];

const HIDDEN: Field = {
  name: "hidden",
  label: "Hide from the site",
  kind: "checkbox",
  help: "Keeps it here in the editor but takes it off the page.",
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

/** The sections the code knows how to draw, then "custom", which is drawn from its own fields. */
export const SECTION_KINDS = [
  "custom",
  "about",
  "toolkit",
  "projects",
  "cp",
  "journey",
  "moments",
  "training",
  "contact",
] as const;

/** Hashes that already mean something else on the page, so a custom section cannot take them. */
export const RESERVED_SECTION_IDS =
  /^(top|main|cv|custom|_.*|problem-solving|posts|hobbies|certificates|studio|images|data|pdfjs|404|(project|room|post|cert|photo)-.*)$/;

const ROOM_ICONS = ["goal", "crown", "puzzle", "palette", "book", "music", "game", "star"] as const;

const LINK_ICONS = [
  "email",
  "github",
  "linkedin",
  "codeforces",
  "leetcode",
  "phone",
  "website",
  "document",
  "link",
] as const;

const moments: Collection = {
  name: "moments",
  title: "Moments",
  singular: "moment",
  description:
    "Certificates, awards, competitions and volunteering. The About page shows three, featured ones first, and the Certificates page shows all of them.",
  file: "content/data/moments.json",
  idField: "id",
  titleField: "title",
  metaFields: ["type", "org", "date"],
  fields: [
    {
      name: "id",
      label: "Link name",
      kind: "text",
      required: true,
      slug: true,
      help: "Filled in from the title. It is the link to this moment, so changing it later breaks any link already shared.",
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
          upload: "certificate",
          help: "Optional. The small image shown as the tilted polaroid.",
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
      help: "Two or three sentences of story.",
    },
    {
      name: "memory",
      label: "The memory",
      kind: "text",
      help: "One personal line, shown as a quote.",
    },
    {
      name: "skills",
      label: "Skills gained",
      kind: "chips",
      suggestFrom: "self",
    },
    {
      name: "featured",
      label: "Featured",
      kind: "checkbox",
      help: "Shown before the others.",
    },
    HIDDEN,
  ],
};

const projects: Collection = {
  name: "projects",
  title: "Projects",
  singular: "project",
  description:
    "The project cards, and the case study behind each one. Only the starred fields are needed; anything left empty is left off the page.",
  file: "content/data/projects.json",
  idField: "slug",
  titleField: "title",
  metaFields: ["type", "summary"],
  fields: [
    {
      name: "slug",
      label: "Link name",
      kind: "text",
      required: true,
      slug: true,
      help: "Filled in from the title. It is the link to this project, so changing it later breaks any link already shared.",
      placeholder: "matchday-stats",
    },
    { name: "title", label: "Title", kind: "text", required: true },
    {
      name: "type",
      label: "Type",
      kind: "text",
      required: true,
      help: "A few words, e.g. “Web app”.",
    },
    { name: "summary", label: "One-line description", kind: "textarea", required: true },
    { name: "stack", label: "Tech", kind: "chips", required: true, suggestFrom: "self" },
    { name: "repoUrl", label: "Repository", kind: "url" },
    { name: "demoUrl", label: "Live demo", kind: "url" },
    {
      name: "cover",
      label: "Cover image",
      kind: "image",
      upload: "project-cover",
    },
    {
      name: "role",
      label: "Role",
      kind: "text",
      help: "E.g. “Solo developer”.",
    },
    { name: "timeline", label: "When", kind: "text", placeholder: "2026" },
    {
      name: "team",
      label: "Team",
      kind: "text",
      help: "“Just me” is a perfectly good answer.",
    },
    {
      name: "results",
      label: "Results",
      kind: "list",
      help: "Numbers or short facts. The first one is shown very large on the card, so put the best one on top.",
      fields: [
        { name: "label", label: "Label", kind: "text", required: true },
        { name: "value", label: "Value", kind: "text", required: true },
      ],
    },
    {
      name: "problem",
      label: "The problem",
      kind: "paragraphs",
      help: "What was wrong before this existed. One paragraph per block.",
    },
    {
      name: "plan",
      label: "The approach",
      kind: "list",
      help: "The steps you took. Two to four work best.",
      fields: [
        { name: "title", label: "Step", kind: "text", required: true },
        { name: "detail", label: "What it means", kind: "textarea", required: true },
      ],
    },
    {
      name: "drawing",
      label: "Drawing in the approach",
      kind: "select",
      options: ["none", "daily-tables"],
      optionLabels: { none: "None", "daily-tables": "One table per day, oldest dropped" },
      help: "An animated picture above the steps.",
    },
    {
      name: "plays",
      label: "What it does",
      kind: "list",
      help: "The features worth showing off.",
      fields: [
        { name: "title", label: "Feature", kind: "text", required: true },
        { name: "detail", label: "What it does", kind: "textarea", required: true },
      ],
    },
    {
      name: "learned",
      label: "What I learned",
      kind: "paragraphs",
      help: "The honest version. One paragraph per block.",
    },
    {
      name: "gallery",
      label: "Gallery",
      kind: "images",
      upload: "project-cover",
      help: "Screenshots, opened full size in the document viewer.",
    },
    {
      name: "videos",
      label: "Videos",
      kind: "list",
      help: "Each one needs a link or a file. A YouTube link is best for anything longer than a minute.",
      oneOf: ["link", "file"],
      fields: videoFields("project-video", "project-cover"),
    },
    HIDDEN,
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
    { name: "slug", label: "Link name", kind: "text", required: true, slug: true },
    { name: "title", label: "Title", kind: "text", required: true },
    {
      name: "room",
      label: "Where it belongs",
      kind: "select",
      required: true,
      options: ["problem-solving"],
      optionsFrom: "rooms",
      help: "A hobby room, or problem-solving to show it in the problem solving section.",
    },
    {
      name: "tag",
      label: "Tag",
      kind: "text",
      required: true,
      help: "Any word you like. Visitors can filter posts by it.",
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
      help: "Optional.",
    },
    {
      name: "body",
      label: "The post",
      kind: "paragraphs",
      required: true,
      help: "The full read, with a blank line between paragraphs.",
    },
    HIDDEN,
  ],
};

const journey: Collection = {
  name: "journey",
  title: "Journey",
  singular: "entry",
  description: "The timeline: education, experience, activities and volunteering.",
  file: "content/data/journey.json",
  idField: "id",
  titleField: "title",
  metaFields: ["year", "place", "type"],
  fields: [
    { name: "id", label: "Link name", kind: "text", required: true, slug: true },
    {
      name: "year",
      label: "Year",
      kind: "text",
      required: true,
      help: "A range like “2023–24” is fine.",
    },
    { name: "title", label: "Title", kind: "text", required: true },
    { name: "place", label: "Place", kind: "text", required: true },
    { name: "type", label: "Type", kind: "select", required: true, options: JOURNEY_TYPES },
    { name: "description", label: "Description", kind: "textarea" },
    HIDDEN,
  ],
};

const skills: Collection = {
  name: "skills",
  title: "Toolkit",
  singular: "card",
  description: "The skill cards and the chips on them.",
  file: "content/data/skills.json",
  idField: "id",
  titleField: "title",
  metaFields: [],
  fields: [
    { name: "id", label: "Link name", kind: "text", required: true, slug: true },
    { name: "title", label: "Card title", kind: "text", required: true },
    { name: "skills", label: "Skills", kind: "chips", required: true, suggestFrom: "self" },
    HIDDEN,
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
    "A number from a platform with no API, typed by you. Shown in the problem solving section, marked as entered by hand. Leave the value empty to show only a link.",
  file: "content/data/stats.json",
  idField: "id",
  titleField: "label",
  metaFields: ["value"],
  fields: [
    {
      name: "id",
      label: "Link name",
      kind: "text",
      required: true,
      slug: true,
      placeholder: "cses",
    },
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
  description: "Name, job title, tagline, about, contact links and the CV.",
  file: "content/data/profile.json",
  single: true,
  titleField: "name",
  fields: [
    { name: "name", label: "Name", kind: "text", required: true },
    {
      name: "title",
      label: "Job title",
      kind: "text",
      required: true,
      help: "The gold line under your name, and part of the browser tab and share card.",
    },
    {
      name: "initials",
      label: "Monogram",
      kind: "text",
      required: true,
      help: "Two letters, shown on the share card.",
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
    { name: "availability", label: "Availability line", kind: "text", required: true },
    {
      name: "socials",
      label: "Links",
      kind: "list",
      help: "Add as many as you like. They show in the contact section and the footer.",
      fields: [
        { name: "icon", label: "Icon", kind: "select", required: true, options: LINK_ICONS },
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

const sections: Collection = {
  name: "sections",
  title: "Page sections",
  singular: "section",
  description:
    "The parts of the site. Their order here is their order on the home page, the About page and in the menu. Hide them, rename them, or add your own with the kind “Custom”.",
  file: "content/data/sections.json",
  idField: "id",
  titleField: "title",
  metaFields: ["nav"],
  fields: [
    {
      name: "kind",
      label: "Kind",
      kind: "select",
      required: true,
      options: SECTION_KINDS,
      optionLabels: {
        custom: "Custom (your own)",
        about: "About",
        toolkit: "Toolkit",
        projects: "Projects",
        cp: "Problem solving",
        journey: "Journey",
        moments: "Moments",
        training: "Hobby rooms",
        contact: "Contact",
      },
      help: "“Custom” is your own section, written below. The others are built in and take their content from their own page in this editor.",
    },
    { name: "title", label: "Title", kind: "text", required: true },
    {
      name: "id",
      label: "Link name",
      kind: "text",
      required: true,
      slug: true,
      showIf: { field: "kind", is: "custom" },
      help: "Filled in from the title. The section's address, such as /talks.",
    },
    {
      name: "nav",
      label: "Name in the menu",
      kind: "text",
      required: true,
      help: "One or two words.",
    },
    {
      name: "homeTitle",
      label: "Title on the home page",
      kind: "text",
      showIf: { field: "kind", is: ["projects", "cp", "journey", "toolkit", "training"] },
      help: "Optional. These sections also appear on the home page, where they can have their own title.",
    },
    {
      name: "subtitle",
      label: "Introduction",
      kind: "textarea",
      help: "Optional. One or two sentences under the title.",
    },
    {
      name: "place",
      label: "Where it goes",
      kind: "select",
      required: true,
      options: ["home", "about", "own"],
      optionLabels: {
        home: "On the home page",
        about: "On the About page",
        own: "Its own page, with a link in the menu",
      },
      showIf: { field: "kind", is: "custom" },
    },
    {
      name: "body",
      label: "Text",
      kind: "paragraphs",
      showIf: { field: "kind", is: "custom" },
      help: "Optional. Leave a blank line between paragraphs.",
    },
    {
      name: "layout",
      label: "Show the items as",
      kind: "select",
      options: ["cards", "list", "gallery"],
      showIf: { field: "kind", is: "custom" },
    },
    {
      name: "items",
      label: "Items",
      kind: "list",
      showIf: { field: "kind", is: "custom" },
      fields: [
        { name: "title", label: "Title", kind: "text", required: true },
        { name: "meta", label: "Small line", kind: "text", help: "A date, a place, a role." },
        { name: "text", label: "Text", kind: "textarea" },
        { name: "image", label: "Image", kind: "image", upload: "section-image" },
        { name: "url", label: "Link", kind: "url" },
        { name: "urlLabel", label: "Link text", kind: "text", placeholder: "Read more" },
      ],
    },
    {
      name: "board",
      label: "Dark blue background",
      kind: "checkbox",
      showIf: { field: "kind", is: "custom" },
    },
    HIDDEN,
  ],
};

const rooms: Collection = {
  name: "rooms",
  title: "Hobby rooms",
  singular: "room",
  description: "The rooms in “Off the pitch”. A new room gets a card and its own panel.",
  file: "content/data/rooms.json",
  idField: "id",
  titleField: "title",
  metaFields: ["oneLiner"],
  fields: [
    {
      name: "id",
      label: "Link name",
      kind: "text",
      required: true,
      slug: true,
      help: "Filled in from the title. Posts point at it, so changing it unlinks them.",
    },
    { name: "title", label: "Title", kind: "text", required: true },
    { name: "icon", label: "Icon", kind: "select", required: true, options: ROOM_ICONS },
    { name: "oneLiner", label: "One line", kind: "text", required: true },
    { name: "intro", label: "Introduction", kind: "textarea", required: true },
    {
      name: "keyStat",
      label: "Headline number",
      kind: "group",
      optional: true,
      fields: [
        { name: "value", label: "Value", kind: "text", required: true, placeholder: "4:12" },
        { name: "label", label: "Label", kind: "text", required: true },
      ],
    },
    {
      name: "featured",
      label: "Featured note",
      kind: "group",
      optional: true,
      fields: [
        { name: "title", label: "Title", kind: "text", required: true },
        { name: "text", label: "Text", kind: "textarea", required: true },
      ],
    },
    {
      name: "football",
      label: "Formation board",
      kind: "group",
      optional: true,
      help: "Positions are percentages of the pitch: 0 to 100 across, and 0 (their goal) to 100 (yours) down.",
      fields: [
        { name: "formation", label: "Formation", kind: "text", required: true },
        {
          name: "players",
          label: "Players",
          kind: "list",
          fields: [
            { name: "label", label: "Position", kind: "text", required: true },
            { name: "x", label: "Across", kind: "number", required: true },
            { name: "y", label: "Down", kind: "number", required: true },
          ],
        },
        {
          name: "runs",
          label: "Runs",
          kind: "list",
          fields: [
            { name: "label", label: "What the run is", kind: "text", required: true },
            {
              name: "from",
              label: "From",
              kind: "group",
              fields: [
                { name: "x", label: "Across", kind: "number", required: true },
                { name: "y", label: "Down", kind: "number", required: true },
              ],
            },
            {
              name: "to",
              label: "To",
              kind: "group",
              fields: [
                { name: "x", label: "Across", kind: "number", required: true },
                { name: "y", label: "Down", kind: "number", required: true },
              ],
            },
          ],
        },
        {
          name: "bars",
          label: "Number bars",
          kind: "list",
          fields: [
            { name: "label", label: "Label", kind: "text", required: true },
            { name: "value", label: "Value", kind: "number", required: true },
            { name: "max", label: "Out of", kind: "number", required: true },
          ],
        },
      ],
    },
    {
      name: "chess",
      label: "Chess board",
      kind: "group",
      optional: true,
      help: "Shows your chess.com ratings, plus anything you write here.",
      fields: [
        { name: "working", label: "Working on", kind: "text" },
        {
          name: "games",
          label: "Favourite games",
          kind: "list",
          fields: [
            { name: "title", label: "Title", kind: "text", required: true },
            { name: "line", label: "Opening", kind: "text", required: true },
            { name: "why", label: "Why", kind: "textarea", required: true },
          ],
        },
      ],
    },
    {
      name: "puzzles",
      label: "Puzzle times",
      kind: "group",
      optional: true,
      fields: [
        { name: "kinds", label: "Kinds", kind: "chips" },
        {
          name: "bests",
          label: "Personal bests",
          kind: "list",
          fields: [
            { name: "label", label: "Label", kind: "text", required: true },
            { name: "value", label: "Value", kind: "text", required: true },
          ],
        },
      ],
    },
    {
      name: "design",
      label: "Design gallery",
      kind: "group",
      optional: true,
      fields: [
        {
          name: "albums",
          label: "Albums",
          kind: "list",
          folds: true,
          help: "Everything about one thing together: its pictures, videos and files. Each album gets a card and a page of its own.",
          fields: [
            { name: "title", label: "Title", kind: "text", required: true },
            {
              name: "text",
              label: "Description",
              kind: "textarea",
              help: "Optional. One or two sentences about it.",
            },
            ...GALLERY_FIELDS,
            {
              name: "cover",
              label: "Cover picture",
              kind: "image",
              upload: "design-piece",
              pickFrom: ["photos", "pieces"],
              help: "Optional. Choose one of the album's pictures or upload another. Without one, the card shows the first picture.",
            },
          ],
        },
        ...GALLERY_FIELDS,
      ],
    },
    HIDDEN,
  ],
};

export const collections: readonly Collection[] = [
  sections,
  projects,
  profile,
  journey,
  moments,
  posts,
  rooms,
  skills,
  stats,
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
  "section-image": "images/sections",
  "design-piece": "images/design",
  "project-video": "videos/projects",
  "design-video": "videos/design",
  "design-file": "files/design",
  "profile-photo": "images",
  cv: "cv",
};

const VIDEO = [".mp4", ".webm"];

export const uploadExtensions: Record<UploadTarget, readonly string[]> = {
  certificate: [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".avif"],
  "moment-photo": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  "project-cover": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  "post-cover": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  "section-image": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  "design-piece": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  "project-video": VIDEO,
  "design-video": VIDEO,
  "design-file": [".pdf", ".pptx", ".docx"],
  "profile-photo": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
  cv: [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".avif"],
};

/** 12 MB. A certificate scan or a CV has no business being larger. */
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

/** 25 MB, for videos and design files. Each is sent in one request and stays in the repository. */
export const MAX_LARGE_BYTES = 25 * 1024 * 1024;
