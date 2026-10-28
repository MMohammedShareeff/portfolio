// The toolkit cards live in content/data/skills.json and are edited through /studio (CLAUDE.md
// section 19).
//
// TODO(content): the card titles and chips are still the ones written for the build. Replace them
// in the studio, not here.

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
  icon: "code" | "layers" | "database" | "palette";
  /** Optional: the colour of the icon tile. Left out, the tile is `--tint`. */
  accent?: SkillAccent;
  skills: string[];
};

export const skillGroups: SkillGroup[] = data as SkillGroup[];
