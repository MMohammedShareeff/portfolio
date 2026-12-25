// The toolkit lives in content/data/skills.json and is changed in the editor.
import data from "./data/skills.json";

export type SkillGroup = { id: string; title: string; skills: string[]; hidden?: boolean };

export const skillGroups: SkillGroup[] = (data as SkillGroup[]).filter((group) => !group.hidden);
