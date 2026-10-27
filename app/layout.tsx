import type { Metadata } from "next";
import { Sora, Manrope, Caveat } from "next/font/google";
import "../styles/globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { profile } from "@/content/profile";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  fallback: ["ui-sans-serif", "cursive"],
});

export const metadata: Metadata = {
  title: `${profile.name} · ${profile.title}`,
  description: profile.tagline,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // suppressHydrationWarning is needed on both root elements. Browser extensions (Grammarly,
  // Night Eye and others) add attributes to <html> and <body> before React hydrates, which React
  // reports as a mismatch. next-themes also sets the theme class on <html> from the client
  // (CLAUDE.md section 10). It only silences this one element's own attributes and text, never its
  // children, so real mismatches inside the page still surface.
  return (
    <html
      lang="en"
      className={`${sora.variable} ${manrope.variable} ${caveat.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="theme-fade flex min-h-full flex-col bg-page text-ink"
        suppressHydrationWarning
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
