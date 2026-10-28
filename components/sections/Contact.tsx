import Image from "next/image";
import type { ComponentType } from "react";
import { Download, Mail, Trophy } from "lucide-react";
import { BRAND_COLORS, GitHubMark, LinkedInMark } from "@/components/icons/brand";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { ViewerButton } from "@/components/ui/ViewerLink";
import { chapterById } from "@/content/chapters";
import { profile, type Social } from "@/content/profile";

const chapter = chapterById("contact");

const cvUpdated = new Date(`${profile.cv.updated}-01`).toLocaleDateString("en-GB", {
  month: "long",
  year: "numeric",
});

/**
 * The email link with a subject already filled in, so a visitor does not have to invent one and the
 * owner can see at a glance where the message came from. Built from the profile's own email entry,
 * so there is still exactly one place the address is written down.
 */
const email = profile.socials.find((social) => social.id === "email");
const mailto = email
  ? `${email.href}?subject=${encodeURIComponent("Hello from your portfolio")}`
  : "#contact";

/**
 * TODO(T-138): keyed by the four ids the `Social` union allows today. When a link becomes a row the
 * owner can add, both the icon and its colour come from the record, chosen from a named list.
 *
 * `brand` is the mark's own colour (D34), used only on the white tile it sits on. Email is not a
 * brand, so it keeps the palette's tinted tile.
 */
const SOCIAL_ICONS: Record<
  Social["id"],
  { Icon: ComponentType<{ className?: string }>; brand?: string }
> = {
  email: { Icon: Mail },
  github: { Icon: GitHubMark, brand: BRAND_COLORS.github },
  linkedin: { Icon: LinkedInMark, brand: BRAND_COLORS.linkedin },
  codeforces: { Icon: Trophy, brand: BRAND_COLORS.codeforces },
};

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
export default function Contact() {
  return (
    <div className="mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader id="contact-heading" label={chapter.label} title={chapter.title} />

      <div className="mt-8 overflow-hidden rounded-(--radius-card) border border-line bg-surface">
        {/* 1. The ask, and the one action that answers it. */}
        <div className="flex flex-col gap-5 border-b border-line p-5 md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <p className="max-w-(--container-prose) font-display text-h3 font-semibold md:text-h3-lg">
              {profile.availability}
            </p>
            <p className="mt-2 max-w-(--container-prose) text-body text-muted">
              No form, no newsletter, no autoresponder. Mail goes straight to my inbox and I answer
              it myself.
            </p>
          </div>
          <div className="shrink-0">
            <Button href={mailto} className="w-fit">
              <Mail aria-hidden="true" className="h-4 w-4" />
              Email me
            </Button>
            <p className="mt-2 font-chalk text-chalk text-muted md:text-chalk-lg">
              ← fastest way to reach me
            </p>
          </div>
        </div>

        {/* 2. Every way to reach me, two across on a wide screen. */}
        <ul className="grid gap-3 border-b border-line p-5 sm:grid-cols-2 md:p-8">
          {profile.socials.map((social) => {
            const { Icon, brand } = SOCIAL_ICONS[social.id];
            const external = social.id !== "email";
            return (
              <li key={social.id} className="flex items-center gap-2">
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
                      brand
                        ? "shrink-0 rounded-xl border border-line bg-white p-2"
                        : "shrink-0 rounded-xl bg-tint p-2 text-ink"
                    }
                    style={brand ? { color: brand } : undefined}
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
          <Image
            src={profile.cv.thumb}
            alt=""
            width={400}
            height={566}
            sizes="88px"
            className="h-28 w-[88px] shrink-0 rounded-md border border-line bg-tint object-cover"
          />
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
