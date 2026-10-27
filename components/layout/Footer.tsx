import { Briefcase, Code, Mail, Trophy } from "lucide-react";
import { profile, type Social } from "@/content/profile";

/**
 * TODO(content): lucide-react v1 removed every brand icon, so there is no GitHub or LinkedIn
 * mark available. These are neutral stand-ins. Each link carries the real service name as its
 * accessible label and tooltip, so nothing is ambiguous to a screen reader or on hover. Swap in
 * proper brand SVGs if the owner wants the recognisable logos.
 */
const icons: Record<Social["id"], typeof Mail> = {
  email: Mail,
  github: Code,
  linkedin: Briefcase,
  codeforces: Trophy,
};

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-(--container-content) flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
        <p className="text-ui text-muted">© 2026 {profile.name} · Built with strategy</p>
        <ul className="flex items-center gap-2">
          {profile.socials.map((social) => {
            const Icon = icons[social.id];
            const external = social.id !== "email";
            return (
              <li key={social.id}>
                <a
                  href={social.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  aria-label={social.label}
                  title={social.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-gold hover:text-ink"
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
}
