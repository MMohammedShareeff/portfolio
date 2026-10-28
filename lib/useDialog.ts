"use client";

import { useEffect, type RefObject } from "react";

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), " +
  'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Every dialog currently mounted, innermost last.
 *
 * Overlays nest: a project panel (T-060) has a gallery that opens the document viewer (T-053) on
 * top of it. Without this, both would hear the same Esc and both would close, and Tab would be
 * trapped by two rings at once. Only the dialog on top of the stack handles the keyboard; the ones
 * underneath keep their scroll lock and their focus return, and take over again when it closes.
 */
const stack: HTMLElement[] = [];

/**
 * The dialog behaviour every overlay needs (CLAUDE.md section 13): focus moves in, Tab and
 * Shift+Tab cycle inside, Esc closes, page scroll is locked, and focus returns to whatever opened
 * the dialog.
 *
 * Used by the document viewer (T-050) and the overlay panels (T-060). The nav's full-screen menu
 * still has its own copy of this logic from T-022; it can move over here when it is next touched.
 *
 * Focus is returned to `document.activeElement` as it was at the moment the dialog opened, which is
 * the element that was clicked. That is more reliable than passing a trigger ref around, because
 * the trigger can be inside content that unmounts while the dialog is open.
 */
export function useDialog({
  open,
  ref,
  onClose,
}: {
  open: boolean;
  ref: RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;

    const node = ref.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (node) stack.push(node);

    // Focus the panel itself rather than its first control: the first control in the viewer is
    // Download, and focusing it would make Enter download the file straight away.
    node?.focus();

    function onKeyDown(event: KeyboardEvent) {
      // A dialog opened on top of this one owns the keyboard until it closes.
      if (!node || stack[stack.length - 1] !== node) return;

      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (focusable.length === 0) {
        event.preventDefault();
        node.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      // Focus can be outside this dialog entirely, because the dialog above it just closed and
      // handed focus back to a trigger that lives in the content underneath. Pull it back in.
      if (!node.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }

      if (event.shiftKey && (active === first || active === node)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (node) {
        const index = stack.lastIndexOf(node);
        if (index !== -1) stack.splice(index, 1);
      }
      // Only the last dialog to close gives the page its scrolling back. A nested dialog captured
      // "hidden" as the previous value, so restoring it keeps the page locked for the one below.
      document.body.style.overflow = stack.length === 0 ? previousOverflow : "hidden";
      // The opener can be gone by now (a filtered list, a closed panel), so check it is still
      // in the document before handing focus back to it.
      if (opener && document.contains(opener)) opener.focus();
    };
  }, [open, ref, onClose]);
}
