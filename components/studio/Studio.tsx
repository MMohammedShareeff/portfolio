"use client";

import { useState } from "react";
import { CollectionEditor } from "./CollectionEditor";
import { collections } from "@/lib/studio/schema";
import { cn } from "@/lib/cn";

/**
 * The content studio shell (T-123, CLAUDE.md section 19).
 *
 * It exists so that adding a certificate, a post or a project never means editing a TypeScript
 * array (decision D23). This part is only the frame: the sidebar of collections, and whichever
 * `CollectionEditor` is open.
 *
 * The editor is **keyed on the collection name**, so switching collection remounts it with empty
 * state instead of needing an effect to clear the previous one's records.
 *
 * Only reachable in development. `app/studio/page.tsx` answers 404 otherwise, and so do both API
 * routes.
 */
export function Studio() {
  const [collectionName, setCollectionName] = useState(collections[0].name);
  const [dirty, setDirty] = useState(false);

  const collection = collections.find((entry) => entry.name === collectionName) ?? collections[0];

  return (
    <div className="min-h-screen bg-page text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-baseline gap-3 px-4 py-3">
          <h1 className="font-display text-h3 font-semibold md:text-h3-lg">Content studio</h1>
          <span className="rounded-full bg-tint px-2.5 py-1 text-ui font-semibold text-muted">
            development only
          </span>
          <p className="text-ui text-muted">
            Edits files in this repository. Nothing is live until you commit and push.
          </p>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-6 lg:flex-row lg:items-start">
        <nav
          aria-label="Collections"
          className="flex flex-wrap gap-2 lg:w-44 lg:shrink-0 lg:flex-col"
        >
          {collections.map((entry) => (
            <button
              key={entry.name}
              type="button"
              onClick={() => {
                // Switching collection throws away unsaved edits, because nothing is kept in
                // memory for a collection that is not open.
                if (dirty && !window.confirm("Leave unsaved changes behind?")) return;
                setDirty(false);
                setCollectionName(entry.name);
              }}
              aria-current={entry.name === collectionName ? "true" : undefined}
              className={cn(
                "rounded-lg px-3 py-2 text-left text-ui font-semibold transition-colors",
                entry.name === collectionName
                  ? "bg-tint text-ink"
                  : "text-muted hover:bg-tint hover:text-ink",
              )}
            >
              {entry.title}
            </button>
          ))}
        </nav>

        <div className="min-w-0 flex-1">
          <CollectionEditor
            key={collection.name}
            collection={collection}
            onDirtyChange={setDirty}
          />
        </div>
      </div>
    </div>
  );
}
