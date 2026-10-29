/**
 * The marks lucide does not have.
 *
 * `lucide-react` v1 removed every brand icon, so GitHub and LinkedIn had to be stand-ins (the
 * footer used a generic code glyph and a briefcase). A link to a service is the one place a
 * recognisable mark genuinely helps: you spot it before you read it. These are hand-written paths,
 * not an icon package, so they cost nothing and inherit `currentColor` like every lucide icon.
 *
 * The knight and the football are the two custom shapes CLAUDE.md section 3 always planned, for the
 * chess and football rooms, where a crown and a goalpost were standing in.
 *
 * All four are decorative: every one sits inside a link or a card that already names itself, so
 * they are `aria-hidden` and the accessible name comes from the text or the label beside them.
 */
type IconProps = { className?: string };

/**
 * Each service's own colour (D34), for the one case where the palette has to give way: a brand mark
 * is recognised by its colour before it is read, and a monochrome GitHub cat beside a monochrome
 * LinkedIn square is two grey squares.
 *
 * **They are only ever used on a white tile**, which is why they are safe. GitHub's near-black and
 * LinkedIn's blue both clear 3:1 on white, and a white tile looks the same in light and dark mode,
 * so the mark cannot be readable in one theme and invisible in the other. Nothing else on the site
 * may use these: section 17's rule stands everywhere a mark is not involved.
 */
export const BRAND_COLORS = {
  github: "#181717",
  linkedin: "#0A66C2",
  codeforces: "#1F8ACB",
  // Darkened from LeetCode's #FFA116 and chess.com's #81B64C, which measure 2.03:1 and 2.41:1 on
  // white: recognisable but not identifiable, which is the thing 1.4.11 asks for. A shade darker
  // still reads as that orange and that green; invisible does not read as anything.
  leetcode: "#D07C00",
  chesscom: "#6E9C40",
} as const;

export function GitHubMark({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      focusable="false"
    >
      <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-1.96c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.18-1.49 3.14-1.18 3.14-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.41-5.26 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

export function LinkedInMark({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      focusable="false"
    >
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM2.4 9.75h5.16V21H2.4V9.75Zm7.74 0h4.95v1.54h.07c.69-1.17 2.1-1.9 3.6-1.9 3.2 0 3.8 1.92 3.8 4.84V21h-5.16v-5.6c0-1.33-.27-2.73-1.98-2.73-1.66 0-1.98 1.24-1.98 2.65V21h-5.3V9.75Z" />
    </svg>
  );
}

/**
 * Codeforces: the three bars of its logo, which is what the site itself uses as a mark. Each bar
 * keeps its own colour, so this one ignores `currentColor` on purpose — the mark *is* the three
 * colours, and a monochrome version of it is not recognisable (D34).
 */
export function CodeforcesMark({ className }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} focusable="false">
      <rect x="2" y="9" width="5" height="12" rx="1.6" fill="#1F8ACB" />
      <rect x="9.5" y="4" width="5" height="17" rx="1.6" fill="#F8C543" />
      <rect x="17" y="12" width="5" height="9" rx="1.6" fill="#D6433B" />
    </svg>
  );
}

/** LeetCode's mark, in its own orange. Simplified to the two strokes that make it readable small. */
export function LeetCodeMark({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      focusable="false"
    >
      <path d="M14.6 3 7.2 10.5a2.1 2.1 0 0 0 0 3L14.6 21" />
      <path d="M18.4 6.6 21 9.2" />
      <path d="M7.9 12h11.3" />
    </svg>
  );
}

/** The chess room's knight, drawn as a silhouette so it reads at 20px. */
export function ChessKnight({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      focusable="false"
    >
      <path d="M8.2 2c-.5 0-.8.5-.6.9l.5 1.2-1.6.9a5.6 5.6 0 0 0-2.8 4.3l-.2 1.9c-.05.5.3.9.8.9.3 0 .6-.2.75-.5l.6-1.2 1.2.6-.5 1.3a6.7 6.7 0 0 1-1.6 2.4l-.9.9a4.4 4.4 0 0 0-1.3 3.1V20h14v-1.6c0-3-.7-5.3-2-7.3-1-1.5-1.6-2.7-1.9-4.2L12.8 5A3.9 3.9 0 0 0 9.4 2.1L8.2 2Zm-.4 4.9a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z" />
      <path d="M4 21h16v2H4z" />
    </svg>
  );
}

/** The football room's ball: a sphere with the classic panel seams, not any club's badge (D12). */
export function FootballBall({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      focusable="false"
    >
      <circle cx="12" cy="12" r="9.2" />
      <path d="M12 7.4 9.1 9.5l1.1 3.4h3.6l1.1-3.4L12 7.4Z" fill="currentColor" stroke="none" />
      <path d="M12 3.2v4.2M4.1 9.6l5 -.1M19.9 9.6l-5 -.1M7.3 20.1l2.9-7.2M16.7 20.1l-2.9-7.2" />
    </svg>
  );
}
