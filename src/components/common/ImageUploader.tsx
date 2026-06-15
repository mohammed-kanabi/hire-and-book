import { useRef, useState } from "react";
import { Camera, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { useUpload, type UploadBucket } from "@/hooks/useUpload";
import { validateImage } from "@/utils/imageValidation";
import { ImageCropDialog } from "@/components/common/ImageCropDialog";

export interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  bucket: UploadBucket;
  /** Folder inside the bucket. Use `auth.uid()` (or vendor id) to satisfy RLS. */
  folder: string;
  label?: string;
  /** Optional preview aspect ratio. Defaults to square. */
  aspect?: "square" | "wide" | "auto";
  className?: string;
  /** Hide the Replace/Upload button row and make preview itself clickable. */
  compact?: boolean;
  /** Show crop & resize dialog before uploading. Defaults to true. */
  cropBeforeUpload?: boolean;
  /** Output max edge in pixels when cropping. Defaults to 1200 (square) / 1920 (wide). */
  outputSize?: number;
}

/**
 * Reusable image uploader: shows a preview, an Upload button that opens
 * the file picker, and a Remove button. Uploads to a Supabase Storage
 * bucket via the shared `useUpload` hook and returns the public URL.
 */
export function ImageUploader({
  value,
  onChange,
  bucket,
  folder,
  label,
  aspect = "square",
  className,
  compact = false,
  cropBeforeUpload = true,
  outputSize,
}: ImageUploaderProps) {
  const { upload, uploading } = useUpload();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localBusy, setLocalBusy] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const busy = uploading || localBusy;

  const aspectClass =
    aspect === "wide"
      ? "aspect-[16/9]"
      : aspect === "auto"
        ? "min-h-32"
        : "aspect-square";

  const cropAspect = aspect === "wide" ? 16 / 9 : 1;
  const resolvedOutputSize = outputSize ?? (aspect === "wide" ? 1920 : 1200);

  const handlePick = () => inputRef.current?.click();

  const doUpload = async (file: File) => {
    try {
      setLocalBusy(true);
      const res = await upload(bucket, file, { folder });
      onChange(res.publicUrl);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLocalBusy(false);
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const check = validateImage(file);
    if (!check.valid) {
      toast.error(check.error!);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (inputRef.current) inputRef.current.value = "";
    if (cropBeforeUpload && aspect !== "auto") {
      setPendingFile(file);
      return;
    }
    await doUpload(file);
  };


  return (
    <div className={className}>
      {label && (
        <label className="mb-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
          <Camera className="h-3 w-3" /> {label}
        </label>
      )}

      <div
        className={`relative ${aspectClass} w-full overflow-hidden rounded-xl ${compact ? "" : "border border-dashed border-input bg-muted/30"}`}
      >
        {value ? (
          <>
            <img
              src={value}
              alt={label ?? "Uploaded"}
              className="h-full w-full object-cover"
            />
            {compact ? (
              <button
                type="button"
                onClick={handlePick}
                disabled={busy}
                className="absolute inset-0 flex items-center justify-center bg-black/0 text-transparent hover:bg-black/40 hover:text-white transition"
                aria-label="Replace image"
              >
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onChange("")}
                disabled={busy}
                className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-foreground shadow hover:bg-background"
                aria-label="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={handlePick}
            disabled={busy}
            className={`absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-xs ${compact ? "bg-muted/40 text-muted-foreground hover:text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {busy ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Upload className="h-5 w-5" />
            )}
            <span>{busy ? "Uploading…" : "Upload photo"}</span>
          </button>
        )}
      </div>

      {!compact && (
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={handlePick}
            disabled={busy}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium hover:bg-accent disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {value ? "Replace" : "Upload"}
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {pendingFile && (
        <ImageCropDialog
          file={pendingFile}
          aspect={cropAspect}
          outputSize={resolvedOutputSize}
          onCancel={() => setPendingFile(null)}
          onConfirm={async (cropped) => {
            setPendingFile(null);
            await doUpload(cropped);
          }}
        />
      )}
    </div>
  );
}

export default ImageUploader;
