import { forwardRef, useId, useRef, useState, type DragEvent } from "react";
import { Upload, X, FileIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

import type { FileUploadProps } from "./FileUpload.types";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isImage(file: File): boolean {
  return file.type.startsWith("image/");
}

export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  (
    {
      value,
      onChange,
      accept,
      multiple = false,
      maxSizeBytes,
      maxFiles,
      label,
      hint,
      error,
      required,
      disabled,
      className,
      containerClassName,
    },
    ref,
  ) => {
    const { t } = useTranslation("common");
    const inputId = useId();
    const fallbackRef = useRef<HTMLInputElement>(null);
    const inputRef = (ref as React.RefObject<HTMLInputElement>) ?? fallbackRef;
    const [isDragging, setIsDragging] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);
    const files = value ?? [];

    const handleFiles = (incoming: FileList | null) => {
      if (!incoming) return;
      let arr = Array.from(incoming);
      if (maxSizeBytes) {
        const oversized = arr.find((f) => f.size > maxSizeBytes);
        if (oversized) {
          setLocalError(`File too large: ${oversized.name}`);
          return;
        }
      }
      const merged = multiple ? [...files, ...arr] : arr.slice(0, 1);
      if (maxFiles && merged.length > maxFiles) {
        setLocalError(`Maximum ${maxFiles} files`);
        return;
      }
      setLocalError(null);
      onChange?.(merged);
    };

    const onDrop = (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      handleFiles(e.dataTransfer.files);
    };

    const remove = (idx: number) => {
      onChange?.(files.filter((_, i) => i !== idx));
    };

    const displayError = error ?? localError ?? undefined;

    return (
      <div className={cn("w-full space-y-1.5", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-foreground"
          >
            {label}
            {required && <span className="text-destructive ms-0.5">*</span>}
          </label>
        )}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={() => !disabled && (inputRef.current as HTMLInputElement | null)?.click()}
          role="button"
          tabIndex={disabled ? -1 : 0}
          onKeyDown={(e) => {
            if (!disabled && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              (inputRef.current as HTMLInputElement | null)?.click();
            }
          }}
          aria-disabled={disabled || undefined}
          aria-invalid={displayError ? "true" : undefined}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center cursor-pointer transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border bg-card hover:bg-accent/40",
            disabled && "opacity-50 cursor-not-allowed",
            displayError && "border-destructive",
            className,
          )}
        >
          <Upload className="h-6 w-6 text-muted-foreground" aria-hidden />
          <p className="text-sm text-foreground">{t("upload.drag_drop")}</p>
          {maxSizeBytes && (
            <p className="text-xs text-muted-foreground">
              {t("upload.max_size", { size: formatBytes(maxSizeBytes) })}
            </p>
          )}
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            className="sr-only"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            required={required && files.length === 0}
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
        {files.length > 0 && (
          <ul className="mt-2 space-y-2">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${idx}`}
                className="flex items-center gap-3 rounded-md border border-border bg-card p-2"
              >
                {isImage(file) ? (
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="h-10 w-10 rounded object-cover"
                  />
                ) : (
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded bg-muted text-muted-foreground">
                    <FileIcon className="h-5 w-5" aria-hidden />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    remove(idx);
                  }}
                  aria-label={t("upload.remove")}
                  className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {displayError ? (
          <p className="text-xs text-destructive">{displayError}</p>
        ) : (
          hint && <p className="text-xs text-muted-foreground">{hint}</p>
        )}
      </div>
    );
  },
);
FileUpload.displayName = "FileUpload";
