import Image from "next/image";
import { Download } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { ContactForm } from "@/components/ui/ContactForm";
import { chapterById } from "@/content/chapters";
import { profile } from "@/content/profile";

const chapter = chapterById("contact");

const cvUpdated = new Date(`${profile.cv.updated}-01`).toLocaleDateString("en-GB", {
  month: "long",
  year: "numeric",
});

/** T-048. Split card: contact details and the CV on the left, the form on the right. */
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
                {/* TODO(T-052): opens the CV in the document viewer. */}
                <Button href="#cv" size="sm">
                  View CV
                </Button>
                <Button href={profile.cv.file} download variant="outline" size="sm">
                  <Download aria-hidden="true" className="h-4 w-4" />
                  Download
                </Button>
              </div>
            </div>
          </div>
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
