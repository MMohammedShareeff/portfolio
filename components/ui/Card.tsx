import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * 1px border, no heavy shadow. On hover it lifts 3px and the border turns gold
 * (CLAUDE.md sections 5 and 9).
 */
export function Card({
  children,
  className,
  interactive = true,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  as?: "div" | "article" | "li";
}) {
  return (
    <Tag
      className={cn(
        "rounded-(--radius-card) border border-line bg-surface p-5",
        // The hover itself is one CSS class (globals.css), shared with the cards that cannot use
        // this component because they sit on the board band.
        interactive && "card-lift",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
