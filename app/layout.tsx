import type { Metadata } from "next";
import { Sora, Manrope, Caveat } from "next/font/google";
import "../styles/globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { siteUrlObject } from "@/lib/siteUrl";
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

/**
 * T-102, CLAUDE.md section 14.
 *
 * **Everything absolute comes from `siteUrl`**, never from a literal host, so moving to a custom
 * domain later is one environment variable (section 20). `metadataBase` is what lets every other
 * field below stay relative: Next resolves `/opengraph-image` against it, so the card's URL is
 * correct on localhost, on a preview deployment and in production without three code paths.
 *
 * **The title and description are read from the profile**, which the studio owns, so renaming
 * yourself in one place renames the browser tab, the share card and the search result together.
 * The tagline doubles as the description deliberately: it is already one sentence saying what this
 * person does, which is exactly the job, and a second hand-written version would be a second thing
 * to keep true.
 *
 * `openGraph.images` is left unset on purpose. `app/opengraph-image.tsx` registers itself, and
 * naming it here as well would emit the tag twice.
 */
export const metadata: Metadata = {
  metadataBase: siteUrlObject,
  title: `${profile.name} · ${profile.title}`,
  description: profile.tagline,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: `${profile.name} · ${profile.title}`,
    description: profile.tagline,
    url: "/",
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} · ${profile.title}`,
    description: profile.tagline,
  },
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
