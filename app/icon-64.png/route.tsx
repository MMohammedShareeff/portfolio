import { ImageResponse } from "next/og";
import { OG_COLORS } from "@/lib/ogColors";

/** The browser tab icon: the logo on the main blue. */
const size = { width: 64, height: 64 };

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: OG_COLORS.board,
        borderRadius: 14,
      }}
    >
      <svg width="50" height="40" viewBox="0 0 60 48" fill="none">
        <path
          d="M7 41L19 12L30 30L42 9L52 34"
          stroke="#ffffff"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="53" cy="40" r="7" fill={OG_COLORS.gold} />
      </svg>
    </div>,
    { ...size },
  );
}
