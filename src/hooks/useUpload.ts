import { useState } from "react";

import { supabase } from "@/lib/supabase";

export type UploadBucket =
  | "avatars"
  | "covers"
  | "portfolios"
  | "reviews"
  | "payment-receipts"
  | "message-attachments";

export interface UploadResult {
  path: string;
  publicUrl: string;
}

export interface UploadOptions {
  /** Optional folder prefix inside the bucket. Trailing slashes are trimmed. */
  folder?: string;
  /** Override the auto-generated file name (sans extension). */
  fileName?: string;
  /** Upload as `upsert` (overwrite). Default: false. */
  upsert?: boolean;
}

/**
 * Generic uploader for Supabase Storage buckets. RLS policies on each bucket
 * decide who can write where (e.g. only owner can write to portfolios/{vendorId}).
 */
export function useUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const upload = async (
    bucket: UploadBucket,
    file: File,
    opts: UploadOptions = {},
  ): Promise<UploadResult> => {
    setUploading(true);
    setProgress(0);
    try {
      const ext = file.name.includes(".")
        ? file.name.slice(file.name.lastIndexOf(".") + 1)
        : "bin";
      const base =
        opts.fileName ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const folder = opts.folder ? `${opts.folder.replace(/\/+$/, "")}/` : "";
      const path = `${folder}${base}.${ext}`;

      const { error } = await supabase.storage.from(bucket).upload(path, file, {
        upsert: opts.upsert ?? false,
        contentType: file.type || undefined,
        cacheControl: "3600",
      });
      if (error) throw error;
      // Buckets are private — use a long-lived signed URL so the image
      // is actually viewable (getPublicUrl is unusable for private buckets).
      const TEN_YEARS = 60 * 60 * 24 * 365 * 10;
      const { data: signed, error: signErr } = await supabase.storage
        .from(bucket)
        .createSignedUrl(path, TEN_YEARS);
      if (signErr) throw signErr;
      const pub = { publicUrl: signed.signedUrl };
      setProgress(100);
      return { path, publicUrl: pub.publicUrl };
    } finally {
      setUploading(false);
    }
  };

  const remove = async (bucket: UploadBucket, path: string): Promise<void> => {
    const { error } = await supabase.storage.from(bucket).remove([path]);
    if (error) throw error;
  };

  return { upload, remove, uploading, progress };
}