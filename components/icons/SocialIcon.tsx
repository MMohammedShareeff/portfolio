import type { ComponentType } from "react";
import { FileText, Globe, Link2, Mail, Phone } from "lucide-react";
import { BRAND_COLORS, CodeforcesMark, GitHubMark, LeetCodeMark, LinkedInMark } from "./brand";
import type { SocialIconName } from "@/content/profile";

/**
 * A link's icon, chosen by name in the editor. A brand mark sits on white in its own colour, the
 * same tile in both themes, so it can never be readable in one and invisible in the other (D34).
 */
const ICONS: Record<
  SocialIconName,
  { Icon: ComponentType<{ className?: string }>; onWhite?: boolean; color?: string }
> = {
  email: { Icon: Mail },
  phone: { Icon: Phone },
  website: { Icon: Globe },
  document: { Icon: FileText },
  link: { Icon: Link2 },
  github: { Icon: GitHubMark, onWhite: true, color: BRAND_COLORS.github },
  linkedin: { Icon: LinkedInMark, onWhite: true, color: BRAND_COLORS.linkedin },
  leetcode: { Icon: LeetCodeMark, onWhite: true, color: BRAND_COLORS.leetcode },
  codeforces: { Icon: CodeforcesMark, onWhite: true },
};

export function socialIcon(name: SocialIconName) {
  return ICONS[name] ?? ICONS.link;
}
