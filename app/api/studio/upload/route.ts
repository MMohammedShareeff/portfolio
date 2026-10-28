import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  MAX_UPLOAD_BYTES,
  uploadExtensions,
  uploadFolders,
  type UploadTarget,
} from "@/lib/studio/schema";
import { repoRelative, resolveUpload, studioEnabled } from "@/lib/studio/files";

/**
 * Writes one uploaded file into /public and returns the path to store in a content field
 * (T-122, CLAUDE.md section 19, point 4).
 *
 *   POST /api/studio/upload   multipart: file, target
 *   ->  { publicPath, repoPath, kind }
 *
 * `kind` is "pdf" or "image", worked out from the extension, so the form can set a certificate's
 * kind itself instead of asking the owner to repeat what the file already says.
 *
 * Development only, like the collection route.
 */

function isUploadTarget(value: string): value is UploadTarget {
  return Object.hasOwn(uploadFolders, value);
}

export async function POST(request: Request) {
  if (!studioEnabled()) return new NextResponse("Not found", { status: 404 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "The upload was not a form." }, { status: 400 });
  }

  const target = String(form.get("target") ?? "");
  const file = form.get("file");

  if (!isUploadTarget(target)) {
    return NextResponse.json({ error: `Unknown upload target “${target}”.` }, { status: 400 });
  }
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "No file was uploaded." }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    const limit = Math.round(MAX_UPLOAD_BYTES / (1024 * 1024));
    return NextResponse.json(
      {
        error: `That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is ${limit} MB.`,
      },
      { status: 413 },
    );
  }

  const extension = path.extname(file.name).toLowerCase();
  const allowed = uploadExtensions[target];
  if (!allowed.includes(extension)) {
    return NextResponse.json(
      { error: `${extension || "That file"} is not allowed here. Use ${allowed.join(", ")}.` },
      { status: 415 },
    );
  }

  // resolveUpload slugifies the name and then checks the result is still inside the folder it
  // belongs to, so a name like "../../app/page.tsx" cannot escape /public.
  let resolved;
  try {
    resolved = resolveUpload(target, file.name);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }

  await mkdir(path.dirname(resolved.absolute), { recursive: true });
  await writeFile(resolved.absolute, Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({
    publicPath: resolved.publicPath,
    repoPath: repoRelative(resolved.absolute),
    kind: extension === ".pdf" ? "pdf" : "image",
  });
}
