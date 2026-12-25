import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { socialIcon } from "@/components/icons/SocialIcon";
import { isExternal, profile } from "@/content/profile";
import { sectionOf } from "@/content/sections";

const email = profile.socials.find((social) => social.href.startsWith("mailto:"));

/** The end of every page: the ask, the two ways to answer it, and the owner's links. */
export function Foot() {
  const contact = sectionOf("contact");

  return (
    <footer id="contact" className="scroll-mt-0 bg-foot text-white">
      <div className="wrap pt-18 pb-8">
        {contact ? (
          <div className="mb-14 flex flex-wrap items-end justify-between gap-8">
            <div className="min-w-0 flex-[1_1_26rem]">
              <h2 className="font-display text-h2 font-bold">{contact.title}</h2>
              <p className="mt-3.5 text-h4 text-on-board">
                {contact.subtitle ?? profile.availability}
              </p>
              {email ? (
                <p className="mt-4 flex items-center gap-2 text-[1rem] break-all text-white">
                  {email.value}
                  <CopyButton value={email.value} label={email.label} />
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-3">
              {email ? (
                <Button
                  href={`${email.href}?subject=${encodeURIComponent("Hello from your portfolio")}`}
                >
                  Email me
                </Button>
              ) : null}
              <Button href={profile.cv.file} download variant="outline">
                Download CV
              </Button>
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-white/15 pt-5 text-ui text-on-board">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <ul className="flex flex-wrap gap-x-6">
            {profile.socials.map((social) => {
              const { Icon } = socialIcon(social.icon);
              const external = isExternal(social.href);
              return (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="flex min-h-11 items-center gap-2 text-white hover:underline"
                  >
                    <Icon aria-hidden="true" className="h-4.5 w-4.5" />
                    {social.label}
                    {external ? <span className="sr-only">, opens in a new tab</span> : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </footer>
  );
}
