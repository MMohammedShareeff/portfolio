// The toolkit cards live in content/data/skills.json and are changed in the editor.
import data from "./data/skills.json";

/**
 * A card's accent, chosen in the studio from the palette rather than typed as a colour (T-139).
 * `Toolkit.tsx` pairs each one with a foreground that is readable in both themes; "none" is the
 * default tinted tile.
 */
export type SkillAccent = "none" | "gold" | "board" | "navy" | "green" | "red";

export type SkillGroup = {
  id: string;
  /** One of the cards in chapter 2 (CLAUDE.md section 6). */
  title: string;
  /** Icon name, resolved to a component in the Toolkit section. */
  icon: "code" | "layers" | "database" | "palette" | "server" | "wrench" | "cloud" | "trophy";
  /** Optional: the colour of the icon tile. Left out, the tile is `--tint`. */
  accent?: SkillAccent;
  skills: string[];
  hidden?: boolean;
};

export const skillGroups: SkillGroup[] = (data as SkillGroup[]).filter((group) => !group.hidden);
