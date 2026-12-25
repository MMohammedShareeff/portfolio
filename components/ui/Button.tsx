import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * `primary` is the gold one: at most one of them per screen. `solid` is the main action on a light or
 * gold ground, and `outline` is the second choice anywhere, taking the colour of the text around it.
 */
export type ButtonVariant = "primary" | "solid" | "outline";
export type ButtonSize = "sm" | "md";

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-(--radius-btn) font-bold no-underline " +
  "transition-[filter,background-color] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-gold text-on-gold hover:brightness-95",
  solid: "bg-navy text-white hover:brightness-125 dark:bg-gold dark:text-on-gold",
  outline: "shadow-[inset_0_0_0_1.5px_currentColor] hover:bg-current/10",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-11 px-4 text-ui",
  md: "min-h-13 px-6 text-[1rem]",
};

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
};
type AsButton = Common &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Common> & { href?: never };
type AsLink = Common &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof Common> & {
    href: string;
    /** A page of this site, by its path without the base path. Files and hashes are plain links. */
    page?: boolean;
  };

export function Button(props: AsButton | AsLink) {
  const { variant = "primary", size = "md", className, children, ...rest } = props;
  const classes = cn(base, variants[variant], sizes[size], className);

  if (typeof rest.href === "string") {
    const { page, href, ...anchor } = rest as Omit<AsLink, keyof Common>;
    return page ? (
      <Link href={href} {...anchor} className={classes}>
        {children}
      </Link>
    ) : (
      <a href={href} {...anchor} className={classes}>
        {children}
      </a>
    );
  }

  const button = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button {...button} type={button.type ?? "button"} className={classes}>
      {children}
    </button>
  );
}
