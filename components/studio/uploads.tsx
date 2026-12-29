"use client";

import { createContext, useContext } from "react";
import type { UploadTarget } from "@/lib/studio/schema";
import { asset } from "@/lib/asset";

export type UploadResult = { publicPath: string; kind: "pdf" | "image" | "video" | "file" };

type Uploads = {
  /** Holds the file until the next publish and returns the path to put in the field. */
  add: (file: File, target: UploadTarget) => Promise<UploadResult>;
  /** Something an <img> can show, for a file that may not be on the site yet. */
  preview: (path: string) => string;
};

export const UploadsContext = createContext<Uploads>({
  add: () => Promise.reject(new Error("Uploads are not ready yet.")),
  preview: asset,
});

export const useUploads = () => useContext(UploadsContext);
