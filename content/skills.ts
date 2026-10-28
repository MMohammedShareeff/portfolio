// The toolkit cards live in content/data/skills.json and are edited through /studio (CLAUDE.md
// section 19).
//
// TODO(content): the data is still placeholder. Replace it in the studio, not here.

import data from "./data/skills.json";

export type SkillGroup = {
  id: string;
  /** One of the four cards in chapter 2 (CLAUDE.md section 6). */
  title: string;
  /** lucide-react icon name, resolved in the Toolkit section. */
  icon: "code" | "layers" | "database" | "palette";
  skills: string[];
};

export const skillGroups: SkillGroup[] = data as SkillGroup[];
