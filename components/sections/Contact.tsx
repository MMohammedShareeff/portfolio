import { Download, Mail } from "lucide-react";
import { socialIcon } from "@/components/icons/SocialIcon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { CvThumb } from "@/components/ui/CvThumb";
import { ViewerButton } from "@/components/ui/ViewerLink";
import type { Chapter } from "@/content/chapters";
import { isExternal, profile } from "@/content/profile";

const cvUpdated = new Date(`${profile.cv.updated}-01`).toLocaleDateString("en-GB", {
  month: "long",
  year: "numeric",
});

/**
 * The email link with a subject already filled in, so a visitor does not have to invent one and the
 * owner can see at a glance where the message came from. Built from the profile's own email entry,
 * so there is still exactly one place the address is written down.
 */
const email = profile.socials.find((social) => social.href.startsWith("mailto:"));
const mailto = email
  ? `${email.href}?subject=${encodeURIComponent("Hello from your portfolio")}`
  : null;

/**
 * T-048, rebuilt at T-082 for decision D26 (**no message form**) and reorganised at T-147.
 *
 * **The order is the point.** The owner said this chapter was not organised, and it was not: a
 * crowded left column holding three unrelated things, and a thin right column holding one. It now
 * reads top to bottom as the three things a visitor actually wants, in that order:
 *
 *   1. **what I am looking for**, with the one button that starts a conversation beside it;
 *   2. **every way to reach me**, as a grid of tiles with the service's own mark on each;
 *   3. **the CV**, full width, to read or to download.
 *
 * There is no duplicate list any more (T-140), and no half-empty column.
 *
 * The address is deliberately visible as text as well as linked, and copyable, because a tap on
 * "Email me" does nothing useful on a machine with no mail client configured.
 */
export default function Contact({ chapter }: { chapter: Chapter }) {
  return (
    <div className="stagger mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader
        id="contact-heading"
        label={chapter.label}
        title={chapter.title}
        subtitle={chapter.subtitle}
      />

      <div className="mt-8 overflow-hidden rounded-(--radius-card) border border-line bg-surface">
        {/* 1. The ask, and the one action that answers it.
            Both the explanatory paragraph and the "fastest way to reach me" note are gone (T-153),
            at the owner's request. The row is one line and one button now: the heading is the ask,
            the button is the answer, and neither needed a caption telling the visitor what a
            primary button beside an email address is for. With nothing stacked under either side,
            `items-center` finally centres what it says it centres. */}
        <div className="flex flex-col gap-5 border-b border-line p-5 md:flex-row md:items-center md:justify-between md:gap-8 md:p-8">
          <p className="max-w-(--container-prose) font-display text-h3 font-semibold md:text-h3-lg">
            {profile.availability}
          </p>
          {mailto ? (
            <Button href={mailto} className="w-fit shrink-0">
              <Mail aria-hidden="true" className="h-4 w-4" />
              Email me
            </Button>
          ) : null}
        </div>

        {/* 2. Every way to reach me, two across on a wide screen. */}
        <ul className="grid grid-cols-1 gap-3 border-b border-line p-5 sm:grid-cols-2 md:p-8">
          {profile.socials.map((social) => {
            const { Icon, onWhite, color } = socialIcon(social.icon);
            const external = isExternal(social.href);
            return (
              <li key={social.href} className="flex min-w-0 items-center gap-2">
                <a
                  href={social.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="card-lift group flex min-w-0 flex-1 items-center gap-3 rounded-(--radius-card) border border-line px-3 py-3"
                >
                  {/* A brand mark goes on white, in its own colour: the same tile in both themes,
                      so the mark can never be readable in one and invisible in the other (D34). */}
                  <span
                    className={
                      onWhite
                        ? "shrink-0 rounded-xl border border-line bg-white p-2"
                        : "shrink-0 rounded-xl bg-tint p-2 text-ink"
                    }
                    style={color ? { color } : undefined}
                  >
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-ui font-semibold text-muted">{social.label}</span>
                    <span className="block truncate text-body group-hover:underline">
                      {social.value}
                    </span>
                  </span>
                  {external ? <span className="sr-only">, opens in a new tab</span> : null}
                </a>
                <CopyButton value={social.value} label={social.label} />
              </li>
            );
          })}
        </ul>

        {/* 3. The CV (CLAUDE.md section 7), with room to breathe now that it has its own row. */}
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center md:p-8">
          <CvThumb />
          <div className="min-w-0 flex-1">
            <p className="font-display text-h3 font-semibold md:text-h3-lg">Curriculum vitae</p>
            <p className="mt-1 text-ui text-muted">updated {cvUpdated}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ViewerButton hash="#cv">View CV</ViewerButton>
            <Button href={profile.cv.file} download variant="outline">
              <Download aria-hidden="true" className="h-4 w-4" />
              Download
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
