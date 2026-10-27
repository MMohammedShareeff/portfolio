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
        interactive &&
          "hover:border-gold motion-safe:transition-[transform,border-color] motion-safe:duration-200 motion-safe:hover:-translate-y-[3px]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
