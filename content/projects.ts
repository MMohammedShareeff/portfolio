// TODO(content): placeholder project metadata, mirroring the frontmatter in projects/*.mdx.
// The case study bodies are read from the MDX files when the project panel is built (T-061).

export type Project = {
  slug: string;
  title: string;
  type: string;
  summary: string;
  stack: string[];
  repoUrl: string;
  demoUrl?: string;
  cover: string;
  results: { label: string; value: string }[];
};

export const projects: Project[] = [
  {
    slug: "matchday-stats",
    title: "Matchday Stats",
    type: "Web app",
    summary: "A football statistics dashboard that turns raw match data into readable shapes.",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS"],
    repoUrl: "https://github.com/yourhandle/matchday-stats",
    cover: "/images/projects/matchday-stats.png",
    results: [
      { label: "Matches indexed", value: "1,200" },
      { label: "Median query time", value: "40ms" },
    ],
  },
  {
    slug: "contest-notebook",
    title: "Contest Notebook",
    type: "Developer tool",
    summary: "A searchable notebook of algorithms and templates, built for use during contests.",
    stack: ["TypeScript", "Node.js", "MDX"],
    repoUrl: "https://github.com/yourhandle/contest-notebook",
    cover: "/images/projects/contest-notebook.png",
    results: [
      { label: "Templates", value: "90" },
      { label: "Search latency", value: "<10ms" },
    ],
  },
  {
    slug: "pitch-planner",
    title: "Pitch Planner",
    type: "Interactive tool",
    summary: "A tactics board for drawing formations and play arrows, then sharing them as a link.",
    stack: ["React", "TypeScript", "SVG", "Vercel"],
    repoUrl: "https://github.com/yourhandle/pitch-planner",
    cover: "/images/projects/pitch-planner.png",
    results: [
      { label: "Boards shared", value: "300+" },
      { label: "Bundle size", value: "48KB" },
    ],
  },
];
