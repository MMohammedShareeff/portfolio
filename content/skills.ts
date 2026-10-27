// TODO(content): placeholder toolkit. Replace with the owner's real stack.

export type SkillGroup = {
  id: string;
  /** One of the four cards in chapter 2 (CLAUDE.md section 6). */
  title: string;
  /** lucide-react icon name, resolved in the Toolkit section. */
  icon: "code" | "layers" | "database" | "palette";
  skills: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    title: "Languages",
    icon: "code",
    skills: ["C++", "TypeScript", "JavaScript", "Python", "Java", "SQL"],
  },
  {
    id: "frameworks",
    title: "Frameworks",
    icon: "layers",
    skills: ["Next.js", "React", "Node.js", "Express", "Spring Boot", "Tailwind CSS"],
  },
  {
    id: "data",
    title: "Data and tools",
    icon: "database",
    skills: ["PostgreSQL", "MongoDB", "Redis", "Docker", "Git", "Vercel"],
  },
  {
    id: "design",
    title: "Design",
    icon: "palette",
    skills: ["Figma", "Photoshop", "Illustrator", "Premiere Pro", "Motion graphics"],
  },
];
