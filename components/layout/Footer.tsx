import { socialIcon } from "@/components/icons/SocialIcon";
import { isExternal, profile } from "@/content/profile";

/**
 * The last band of the page (T-147).
 *
 * **Board blue, like the nav.** It used to be the page background with a hairline above it, which
 * made the page simply stop; the owner asked for it to be "special and visible like the navbar".
 * Closing on the same colour it opens with turns the page into something bounded: a board at the
 * top, a board at the bottom, the chapters between them.
 *
 * Each link keeps its service's own mark in its own colour on a white tile (D34), which is both
 * recognisable and the one arrangement whose contrast does not change with the theme.
 */
export function Footer() {
  return (
    <footer className="bg-board text-on-board">
      <div className="mx-auto flex max-w-(--container-content) flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
        <p className="text-ui">
          © {new Date().getFullYear()} {profile.name} · Built with strategy
        </p>
        <ul className="flex items-center gap-2">
          {profile.socials.map((social) => {
            const { Icon, onWhite, color } = socialIcon(social.icon);
            const external = isExternal(social.href);
            return (
              <li key={social.href}>
                <a
                  href={social.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  aria-label={social.label}
                  title={social.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-on-board/30 transition-colors hover:border-gold"
                >
                  <span
                    className={
                      onWhite
                        ? "inline-flex h-7 w-7 items-center justify-center rounded-full bg-white"
                        : "inline-flex h-7 w-7 items-center justify-center rounded-full bg-on-board/15"
                    }
                    style={color ? { color } : undefined}
                  >
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </footer>
  );
}
