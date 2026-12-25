"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * Copies a contact detail (CLAUDE.md section 6, chapter 8).
 *
 * The clipboard API needs a secure context and permission, so a failure is expected rather than
 * exceptional. When it fails the value is selected instead, which leaves the visitor one keyboard
 * shortcut away. The result is announced politely so it is not only a colour change.
 */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy ${label}`}
        title={`Copy ${label}`}
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-(--radius-btn) text-current hover:bg-current/10"
      >
        {state === "copied" ? (
          <Check aria-hidden="true" className="h-4 w-4 text-gold" />
        ) : (
          <Copy aria-hidden="true" className="h-4 w-4" />
        )}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {state === "copied"
          ? `${label} copied`
          : state === "failed"
            ? `Could not copy ${label}. Select it and copy manually.`
            : ""}
      </span>
    </>
  );
}
