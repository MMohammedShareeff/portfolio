import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "../styles/globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { siteUrl, siteUrlObject } from "@/lib/siteUrl";
import { profile } from "@/content/profile";

// Bundled rather than fetched from Google, so a build needs no network and a visitor's browser never
// talks to a third party. All three are under the Open Font License (see app/fonts).
const sora = localFont({
  variable: "--font-sora",
  src: "./fonts/sora-latin-wght-normal.woff2",
  weight: "100 800",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const manrope = localFont({
  variable: "--font-manrope",
  src: "./fonts/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const caveat = localFont({
  variable: "--font-caveat",
  src: "./fonts/caveat-latin-wght-normal.woff2",
  weight: "400 700",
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
 * The share card and the icon are routes whose names end in `.png` (`app/og.png`, `app/icon-64.png`).
 * GitHub Pages picks a file's type from its extension, and Next's own `opengraph-image` convention
 * exports a file with none, which LinkedIn then refuses to show.
 */
export const metadata: Metadata = {
  metadataBase: siteUrlObject,
  title: `${profile.name} · ${profile.title}`,
  description: profile.tagline,
  alternates: { canonical: `${siteUrl}/` },
  icons: { icon: `${siteUrl}/icon-64.png` },
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: `${profile.name} · ${profile.title}`,
    description: profile.tagline,
    url: `${siteUrl}/`,
    images: [{ url: `${siteUrl}/og.png`, width: 1200, height: 630, alt: profile.name }],
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    images: [`${siteUrl}/og.png`],
    title: `${profile.name} · ${profile.title}`,
    description: profile.tagline,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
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
