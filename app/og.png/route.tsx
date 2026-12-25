import { ImageResponse } from "next/og";
import { OG_COLORS } from "@/lib/ogColors";
import { profile } from "@/content/profile";
import { ratingLine } from "@/lib/stats/read";

/** The card a link to the site unfurls into: the name, the title and the rating line. */
const size = { width: 1200, height: 630 };

export const dynamic = "force-static";

export function GET() {
  const ratings = ratingLine();
  const low = Math.min(...ratings);
  const span = Math.max(1, Math.max(...ratings) - low);
  const line = ratings
    .map((rating, index) => {
      const x = Math.round((1280 * index) / (ratings.length - 1));
      return `${index ? "L" : "M"}${x} ${Math.round(250 - ((rating - low) / span) * 210)}`;
    })
    .join("");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        padding: "84px 80px",
        backgroundColor: OG_COLORS.board,
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <svg
        width="1200"
        height="260"
        viewBox="0 0 1280 270"
        fill="none"
        style={{ position: "absolute", left: 0, bottom: 0 }}
      >
        <path d={`${line}L1280 272L0 272Z`} fill="#0F3466" />
        <path d={line} stroke={OG_COLORS.gold} strokeWidth="6" strokeLinejoin="round" />
      </svg>
      <div style={{ display: "flex", fontSize: 84, fontWeight: 700 }}>{profile.name}</div>
      <div style={{ display: "flex", fontSize: 44, marginTop: 14, color: OG_COLORS.gold }}>
        {profile.title}
      </div>
    </div>,
    { ...size },
  );
}
