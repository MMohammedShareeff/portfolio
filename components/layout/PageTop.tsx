import type { ReactNode } from "react";

/** The blue band every page but the home page opens with. */
export function PageTop({
  title,
  intro,
  back,
  children,
}: {
  title: string;
  intro?: string;
  /** A way back to the list this page came from. */
  back?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="overflow-hidden bg-board text-white">
      <div className="wrap pt-10 pb-14 md:pt-14 md:pb-16">
        {back ? <div className="rise mb-4">{back}</div> : null}
        <h1 dir="auto" className="rise text-left font-display text-title font-bold break-words">
          {title}
        </h1>
        {intro ? (
          <p
            className="rise mt-4.5 max-w-155 text-lead text-on-board"
            style={{ animationDelay: "0.1s" }}
          >
            {intro}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}
