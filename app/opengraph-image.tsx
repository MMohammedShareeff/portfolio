import { ImageResponse } from "next/og";
import { OG_COLORS } from "@/lib/ogColors";
import { profile } from "@/content/profile";

/**
 * The card a link to this site unfurls into, on LinkedIn, in a chat and in a search result
 * (T-102, CLAUDE.md section 14): the hero on a board background.
 *
 * **Generated rather than a file in `/public`.** It is built from `content/data/profile.json`, so
 * changing the name or the title in the studio changes the share card too — a committed PNG would
 * have gone stale the first time either was edited, silently, in the one place nobody looks.
 *
 * **No custom font is loaded, on purpose.** Satori cannot read `next/font`'s output, so using Sora
 * here would mean fetching a font file over the network during the build. That is a build that can
 * fail for a reason unrelated to the code, to set the typeface on an image most visitors never see
 * deliberately. The system sans is a fair trade; the colours, the layout and the content are what
 * make the card recognisable.
 *
 * Twitter reuses this same image (see `app/layout.tsx`), because a second one at the same size
 * saying the same thing is a second thing to keep in step.
 */
export const alt = `${profile.name} — ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        position: "relative",
        padding: "0 80px",
        backgroundColor: OG_COLORS.board,
        color: OG_COLORS.onBoard,
        fontFamily: "sans-serif",
      }}
    >
      {/* The tactics board, drawn with borders because Satori has no SVG of its own worth
            trusting: the halfway line and the centre circle, exactly the `markings` gesture the
            hero uses (section 7). */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: "72%",
          width: 2,
          backgroundColor: "rgba(255,255,255,0.18)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 195,
          left: "72%",
          marginLeft: -120,
          width: 240,
          height: 240,
          borderRadius: 120,
          border: "2px solid rgba(255,255,255,0.18)",
        }}
      />

      {/* The monogram, the same two letters as the nav and the favicon. */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: OG_COLORS.gold,
          color: OG_COLORS.onGold,
          fontSize: 30,
          fontWeight: 700,
          letterSpacing: 1,
        }}
      >
        {profile.initials}
      </div>

      <div style={{ display: "flex", fontSize: 68, fontWeight: 700, marginTop: 32 }}>
        {profile.name}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 36,
          fontWeight: 700,
          color: OG_COLORS.gold,
          marginTop: 10,
        }}
      >
        {profile.title}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 24,
          color: "rgba(220,235,255,0.82)",
          marginTop: 22,
          maxWidth: 760,
          lineHeight: 1.4,
        }}
      >
        {profile.tagline}
      </div>
    </div>,
    { ...size },
  );
}
