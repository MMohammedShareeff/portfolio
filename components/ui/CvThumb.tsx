import Image from "next/image";
import { FileText } from "lucide-react";
import { profile } from "@/content/profile";
import { cn } from "@/lib/cn";

/**
 * The CV preview card's thumbnail (CLAUDE.md section 7), in the one place both callers share.
 *
 * **The thumbnail is optional** (T-153). It used to be required, which quietly made "put your real
 * CV on the site" a two-part job: export the PDF, *and* produce a cropped first-page image at the
 * right size. Worse, a real PDF left beside the old placeholder's thumbnail would have shown a
 * preview of a document that no longer existed — a small lie on the one card a recruiter clicks.
 *
 * So with no `thumb` the card shows a document-shaped tile instead, which claims nothing. The box is
 * the same size either way, so the row does not reflow depending on whether a thumbnail exists.
 *
 * It is decorative in both forms: the card's own heading and the viewer that opens from it carry the
 * meaning, which is why the image's `alt` is empty rather than a description of a picture of a page.
 */
export function CvThumb({ className }: { className?: string }) {
  const box = cn("h-28 w-[88px] shrink-0 rounded-md border border-line bg-tint", className);

  if (!profile.cv.thumb) {
    return (
      <span aria-hidden="true" className={cn(box, "flex items-center justify-center text-muted")}>
        <FileText className="h-7 w-7" />
      </span>
    );
  }

  return (
    <Image
      src={profile.cv.thumb}
      alt=""
      width={400}
      height={566}
      sizes="88px"
      className={cn(box, "object-cover")}
    />
  );
}
