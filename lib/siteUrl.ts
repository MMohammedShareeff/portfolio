/**
 * The one place the site's own address is decided (CLAUDE.md section 14, T-102).
 *
 * Every absolute URL on the site comes from here: `metadataBase`, the canonical link, the Open
 * Graph and Twitter images, the JSON-LD and the sitemap. Section 14's rule is that the host is
 * **never** written out in a component, so that pointing the site at a custom domain later is this
 * one environment variable and a redeploy (section 20).
 *
 * **The fallback chain degrades rather than breaks** (section 20): the configured value, then the
 * address Vercel gives the deployment, then localhost. So a preview build with no variable set
 * still produces absolute URLs that resolve to itself rather than to someone else's domain, and a
 * developer with no `.env.local` gets a working page instead of a crash.
 *
 * `VERCEL_PROJECT_PRODUCTION_URL` comes first of the two, because `VERCEL_URL` is the *deployment's*
 * unique address — the one with the build hash in it — and a canonical link pointing at a single
 * immutable deployment is worse than no canonical link at all.
 */
function resolve(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const vercel =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;

  return "http://localhost:3000";
}

export const siteUrl = resolve();

/** `siteUrl` as a `URL`, which is what `metadataBase` wants. */
export const siteUrlObject = new URL(siteUrl);
