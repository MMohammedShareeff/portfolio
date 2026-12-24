import { ImageResponse } from "next/og";
import { OG_COLORS } from "@/lib/ogColors";
import { profile } from "@/content/profile";

/**
 * The favicon: the monogram from the nav, on board blue (T-102, CLAUDE.md section 14).
 *
 * It replaces the stock Next.js `favicon.ico`, which had been sitting in a browser tab claiming
 * the site was a framework demo.
 *
 * **32px is the whole design constraint.** The nav's monogram has a dashed gold ring around it;
 * at this size a ring would be two or three pixels of mush, so the gold is the *letters* instead
 * and the board blue is the tile. Same two colours, same two letters, one idea — simplified to the
 * size it is actually seen at rather than shrunk until it is noise.
 */
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: OG_COLORS.board,
        color: OG_COLORS.gold,
        fontSize: 17,
        fontWeight: 700,
        letterSpacing: -0.5,
        fontFamily: "sans-serif",
        borderRadius: 7,
      }}
    >
      {profile.initials}
    </div>,
    { ...size },
  );
}
