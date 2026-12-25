import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** "All projects →". The arrow moves; the words do the talking. */
export function TextLink({
  href,
  external = false,
  className,
  children,
}: {
  href: string;
  external?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const classes = cn(
    "inline-flex min-h-11 items-center gap-2 font-bold text-link hover:underline",
    className,
  );
  const arrow = (
    <span aria-hidden="true" className="arrow">
      →
    </span>
  );

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      {children} {arrow}
      <span className="sr-only">, opens in a new tab</span>
    </a>
  ) : (
    <Link href={href} className={classes}>
      {children} {arrow}
    </Link>
  );
}
