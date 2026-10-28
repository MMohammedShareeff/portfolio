import { Download, FileWarning, Loader2 } from "lucide-react";
import { Button } from "./Button";

/**
 * The document viewer's loading and error states (CLAUDE.md section 7), shared by the PDF and
 * image modes so they fail the same way.
 */

/** A document-shaped skeleton in --tint with a spinner. */
export function DocumentLoading({ label = "Loading document" }: { label?: string }) {
  return (
    <div
      role="status"
      className="mx-auto flex aspect-[1/1.414] w-full max-w-[760px] flex-col items-center justify-center gap-3 rounded-(--radius-card) bg-tint"
    >
      <Loader2 aria-hidden="true" className="h-6 w-6 text-muted motion-safe:animate-spin" />
      <span className="text-ui font-semibold text-muted">{label}</span>
    </div>
  );
}

/**
 * "This file couldn't load. Download it instead." with the Download button, word for word from
 * CLAUDE.md section 7. A viewer that cannot render the file must still hand it over.
 */
export function DocumentError({ file, downloadName }: { file: string; downloadName?: string }) {
  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4 rounded-(--radius-card) border border-line bg-surface p-8 text-center">
      <FileWarning aria-hidden="true" className="h-8 w-8 text-muted" />
      <p className="text-body">This file couldn&apos;t load. Download it instead.</p>
      <Button href={file} download={downloadName ?? true} size="sm">
        <Download aria-hidden="true" className="h-4 w-4" />
        Download
      </Button>
    </div>
  );
}
