/**
 * The only place in the codebase allowed to repeat a palette value as a literal (T-102).
 *
 * CLAUDE.md section 5 forbids hard-coding a hex in a component, because a token can then drift from
 * the palette in one place and nobody notices. The generated images — the Open Graph card and the
 * favicon — are the one genuine exception: they are rendered by Satori with **no stylesheet and no
 * custom properties**, so `var(--board)` resolves to nothing there and the value has to be literal.
 *
 * Keeping the three of them here rather than inline in each image means there is **one** copy to
 * keep in step with section 5's table rather than two, and that this comment is the single place
 * the exception has to be explained.
 *
 * These are the light-theme values, deliberately: an Open Graph card has no theme to follow, and a
 * board band is the same blue in both (section 5).
 */
export const OG_COLORS = {
  /** `--board` */
  board: "#1B4F95",
  /** `--navy`, the deeper blue behind the board */
  navy: "#0B2545",
  /** `--gold` */
  gold: "#FFC93C",
  /** `--on-board`: the only text colour allowed on a board band (section 5). */
  onBoard: "#DCEBFF",
  /** `--on-gold`, for the monogram on a gold tile. */
  onGold: "#3A2A00",
} as const;
