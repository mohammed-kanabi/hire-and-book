/** Allowed image MIME types for uploads */
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
];

/** Max upload size in bytes (8 MB) */
export const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validate a single image file before upload.
 * Returns `{ valid: true }` or `{ valid: false, error: "..." }`.
 */
export function validateImage(file: File): ImageValidationResult {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    const ext = file.name.includes(".")
      ? file.name.slice(file.name.lastIndexOf(".") + 1).toLowerCase()
      : "unknown";
    const allowed = ALLOWED_IMAGE_TYPES
      .map((t) => t.replace("image/", ""))
      .join(", ");
    return {
      valid: false,
      error: `"${file.name}" has unsupported type (.${ext}). Allowed: ${allowed}.`,
    };
  }

  if (file.size > MAX_IMAGE_SIZE) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return {
      valid: false,
      error: `"${file.name}" is ${mb} MB — max allowed is 8 MB.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: `"${file.name}" appears to be empty (0 bytes).`,
    };
  }

  return { valid: true };
}
