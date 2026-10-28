import Image from "next/image";
import { ArrowUpRight, Download, Mail } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { ViewerButton } from "@/components/ui/ViewerLink";
import { chapterById } from "@/content/chapters";
import { profile } from "@/content/profile";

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
  ? `${email.href}?subject=${encodeURIComponent(`Hello from your portfolio`)}`
  : "#contact";

/**
 * T-048, rebuilt at T-082 for decision D26: **there is no message form.**
 *
 * The owner does not want messages arriving through the portfolio, so the right-hand half is a
 * `mailto:` with the subject already written, the same links as large tappable rows, and a chalk
 * note. Nothing to validate, rate-limit, store or leak, and mail lands in a real inbox.
 *
 * The left half is unchanged: the availability line, every link with a copy button, and the CV card.
 * The address is deliberately visible as text as well as linked, because a tap on "Email me" does
 * nothing useful on a machine with no mail client configured.
 */
export default function Contact() {
  return (
    <div className="mx-auto max-w-(--container-content) px-4 py-16 md:py-24">
      <SectionHeader id="contact-heading" label={chapter.label} title={chapter.title} />

      <div className="mt-8 grid gap-6 rounded-(--radius-card) border border-line bg-surface p-5 md:grid-cols-2 md:gap-10 md:p-8">
        <div>
          <p className="max-w-(--container-prose) text-body md:text-body-lg">
            {profile.availability}
          </p>

          <ul className="mt-6 space-y-2">
            {profile.socials.map((social) => (
              <li key={social.id} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-ui font-semibold text-muted">{social.label}</p>
                  <a
                    href={social.href}
                    target={social.id === "email" ? undefined : "_blank"}
                    rel={social.id === "email" ? undefined : "noopener noreferrer"}
                    className="block truncate text-body hover:text-gold"
                  >
                    {social.value}
                  </a>
                </div>
                <CopyButton value={social.value} label={social.label} />
              </li>
            ))}
          </ul>

          {/* The CV preview card (CLAUDE.md section 7). */}
          <div className="mt-8 flex gap-4 rounded-(--radius-card) border border-line p-4">
            <Image
              src={profile.cv.thumb}
              alt=""
              width={400}
              height={566}
              sizes="88px"
              className="h-28 w-[88px] shrink-0 rounded-md border border-line object-cover"
            />
            <div className="flex min-w-0 flex-col">
              <p className="font-display text-h3 font-semibold">Curriculum vitae</p>
              <p className="mt-1 text-ui text-muted">updated {cvUpdated}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-3">
                <ViewerButton hash="#cv" size="sm">
                  View CV
                </ViewerButton>
                <Button href={profile.cv.file} download variant="outline" size="sm">
                  <Download aria-hidden="true" className="h-4 w-4" />
                  Download
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col">
          <h3 className="font-display text-h3 font-semibold md:text-h3-lg">Say hello</h3>
          <p className="mt-2 max-w-(--container-prose) text-body text-muted">
            No form, no newsletter, no autoresponder. Mail goes straight to my inbox and I answer it
            myself.
          </p>

          <Button href={mailto} className="mt-5 w-fit">
            <Mail aria-hidden="true" className="h-4 w-4" />
            Email me
          </Button>

          <ul className="mt-6 flex flex-col gap-2">
            {profile.socials
              .filter((social) => social.id !== "email")
              .map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-(--radius-card) border border-line px-4 py-3 transition-colors hover:border-gold"
                  >
                    <span className="min-w-0">
                      <span className="block text-ui font-semibold text-muted">{social.label}</span>
                      <span className="block truncate text-body group-hover:text-gold">
                        {social.value}
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-gold"
                    />
                  </a>
                </li>
              ))}
          </ul>

          <p className="mt-6 font-chalk text-chalk text-muted md:text-chalk-lg">
            ← fastest way to reach me
          </p>
        </div>
      </div>
    </div>
  );
}
