import { isExternal, profile } from "@/content/profile";
import { siteUrl } from "@/lib/siteUrl";

/** Tells search engines who this page is about, and which profiles are the same person. */
export function JsonLd() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    description: profile.tagline,
    url: `${siteUrl}/`,
    sameAs: profile.socials.map((social) => social.href).filter(isExternal),
  };

  return (
    <script
      type="application/ld+json"
      // "<" is escaped so no text typed in the editor can close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
    />
  );
}
