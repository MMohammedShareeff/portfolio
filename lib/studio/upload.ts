import {
  MAX_UPLOAD_BYTES,
  MAX_LARGE_BYTES,
  uploadExtensions,
  uploadFolders,
  type UploadTarget,
} from "./schema";

/** Wide enough for a full-screen photo on a sharp display, small enough to load on a phone. */
const MAX_WIDTH = 1600;

export type PreparedUpload = { path: string; blob: Blob; kind: "pdf" | "image" | "video" | "file" };

/**
 * Checks a chosen file and gets it ready to publish. Photos are scaled down and turned into WebP
 * here, because a static site has no server to do it when the page is viewed. That also drops the
 * location a phone writes into its photos.
 */
export async function prepareUpload(file: File, target: UploadTarget): Promise<PreparedUpload> {
  const dot = file.name.lastIndexOf(".");
  const extension = dot === -1 ? "" : file.name.slice(dot).toLowerCase();
  const allowed = uploadExtensions[target];

  if (!allowed.includes(extension)) {
    throw new Error(`${extension || "That file"} does not work here. Use ${allowed.join(", ")}.`);
  }
  if (file.size === 0) throw new Error("That file is empty.");
  const video = extension === ".mp4" || extension === ".webm";
  const limit = video || target === "design-file" ? MAX_LARGE_BYTES : MAX_UPLOAD_BYTES;
  if (file.size > limit) {
    throw new Error(
      `That file is ${(file.size / 1048576).toFixed(1)} MB. The limit is ${limit / 1048576} MB.${video ? " Put it on YouTube and paste the link instead." : ""}`,
    );
  }

  const folder = uploadFolders[target];
  const stem = file.name
    .slice(0, dot)
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);

  if (extension === ".pdf") {
    // A CV keeps its own name, because that is the name it is downloaded under.
    const name = target === "cv" ? stem || "CV" : unique(stem);
    return { path: `/${folder}/${name}.pdf`, blob: file, kind: "pdf" };
  }

  if (extension === ".pptx" || extension === ".docx") {
    return { path: `/${folder}/${unique(stem)}${extension}`, blob: file, kind: "file" };
  }

  if (video) {
    return { path: `/${folder}/${unique(stem)}${extension}`, blob: file, kind: "video" };
  }

  const { blob, suffix } = await shrink(file, extension);
  return { path: `/${folder}/${unique(stem)}${suffix}`, blob, kind: "image" };
}

/** Never reuses a name, so a replaced photo cannot show its old self from somebody's cache. */
function unique(stem: string): string {
  return `${(stem || "file").toLowerCase()}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

async function shrink(file: File, extension: string): Promise<{ blob: Blob; suffix: string }> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("The browser could not open that image. Try saving it as a JPG or PNG first.");
  }

  const scale = Math.min(1, MAX_WIDTH / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.86),
  );
  if (!blob) return { blob: file, suffix: extension };
  // Safari writes a PNG when asked for WebP, and says so in the type.
  return { blob, suffix: blob.type === "image/webp" ? ".webp" : ".png" };
}
