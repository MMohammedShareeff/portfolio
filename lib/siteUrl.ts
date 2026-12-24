/**
 * The one place the site's own address is decided (CLAUDE.md section 14, T-102).
 *
 * Every absolute URL on the site comes from here: `metadataBase`, the canonical link, the Open
 * Graph and Twitter images, the JSON-LD and the sitemap. Section 14's rule is that the host is
 * **never** written out in a component, so that pointing the site at a custom domain later is this
 * one environment variable and a redeploy (section 20).
 *
 * On GitHub Pages the deploy workflow sets it from the repository's own Pages address, including the
 * "/portfolio" part, so a renamed repository or a custom domain needs no code change. With nothing
 * set, a developer gets localhost rather than a crash.
 */
function resolve(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return "http://localhost:3000";
}

export const siteUrl = resolve();

/** `siteUrl` as a `URL`, which is what `metadataBase` wants. */
export const siteUrlObject = new URL(siteUrl);
