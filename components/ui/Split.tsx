import type { ReactNode } from "react";

/** A section with its title on the left and its content on the right, stacked on a phone. */
export function Split({
  id,
  title,
  aside,
  children,
}: {
  id: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="stagger grid gap-x-18 gap-y-8 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
      <div>
        <h2 id={id} className="font-display text-h2 font-bold">
          {title}
        </h2>
        {aside}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
