import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";

export interface ImageCropDialogProps {
  file: File;
  /** Crop aspect — defaults to square (1). Use 16/9 for wide. */
  aspect?: number;
  /** Output max edge (long side) in pixels. Defaults to 512. */
  outputSize?: number;
  /** Output mime. Defaults to image/webp for best quality-to-size ratio. */
  outputType?: "image/jpeg" | "image/webp" | "image/png";
  /** JPEG/WEBP quality 0-1. Defaults to 0.92. */
  quality?: number;
  onConfirm: (file: File) => void | Promise<void>;
  onCancel: () => void;
}

/**
 * Lightweight, dependency-free image crop & resize dialog.
 * - Drag (mouse or touch) to pan
 * - Slider / pinch to zoom
 * - Output is re-encoded to the requested type at a bounded size
 */
export function ImageCropDialog({
  file,
  aspect = 1,
  outputSize = 512,
  outputType = "image/webp",
  quality = 0.92,
  onConfirm,
  onCancel,
}: ImageCropDialogProps) {
  const [src, setSrc] = useState<string>("");
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [minZoom, setMinZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);

  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<null | {
    startX: number;
    startY: number;
    ox: number;
    oy: number;
  }>(null);
  const pinchRef = useRef<null | { dist: number; zoom: number }>(null);

  // Load file → data URL → HTMLImageElement
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    const el = new Image();
    el.onload = () => setImg(el);
    el.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Compute min zoom so image always covers the crop frame
  useEffect(() => {
    if (!img || !frameRef.current) return;
    const fw = frameRef.current.clientWidth;
    const fh = frameRef.current.clientHeight;
    const scale = Math.max(fw / img.naturalWidth, fh / img.naturalHeight);
    setMinZoom(scale);
    setZoom(scale);
    setOffset({ x: 0, y: 0 });
  }, [img]);

  const maxZoom = useMemo(() => minZoom * 4, [minZoom]);

  // Clamp offset so image edges never reveal the frame background
  const clamp = (next: { x: number; y: number }, z = zoom) => {
    if (!img || !frameRef.current) return next;
    const fw = frameRef.current.clientWidth;
    const fh = frameRef.current.clientHeight;
    const iw = img.naturalWidth * z;
    const ih = img.naturalHeight * z;
    const maxX = Math.max(0, (iw - fw) / 2);
    const maxY = Math.max(0, (ih - fh) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, next.x)),
      y: Math.min(maxY, Math.max(-maxY, next.y)),
    };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    draggingRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - draggingRef.current.startX;
    const dy = e.clientY - draggingRef.current.startY;
    setOffset(clamp({ x: draggingRef.current.ox + dx, y: draggingRef.current.oy + dy }));
  };
  const onPointerUp = () => {
    draggingRef.current = null;
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), zoom };
    }
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const next = Math.min(
        maxZoom,
        Math.max(minZoom, (Math.hypot(dx, dy) / pinchRef.current.dist) * pinchRef.current.zoom),
      );
      setZoom(next);
      setOffset((o) => clamp(o, next));
    }
  };
  const onTouchEnd = () => {
    pinchRef.current = null;
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const next = Math.min(maxZoom, Math.max(minZoom, zoom * (e.deltaY < 0 ? 1.06 : 0.94)));
    setZoom(next);
    setOffset((o) => clamp(o, next));
  };

  const handleZoom = (z: number) => {
    const next = Math.min(maxZoom, Math.max(minZoom, z));
    setZoom(next);
    setOffset((o) => clamp(o, next));
  };

  const handleReset = () => {
    setZoom(minZoom);
    setOffset({ x: 0, y: 0 });
  };

  const handleConfirm = async () => {
    if (!img || !frameRef.current) return;
    setBusy(true);
    try {
      const fw = frameRef.current.clientWidth;
      const fh = frameRef.current.clientHeight;
      // Source crop rectangle in original image pixels
      const sw = fw / zoom;
      const sh = fh / zoom;
      const cx = img.naturalWidth / 2 - offset.x / zoom;
      const cy = img.naturalHeight / 2 - offset.y / zoom;
      const sx = cx - sw / 2;
      const sy = cy - sh / 2;

      // Output size, capped by requested max edge
      const ratio = sw / sh;
      let outW = outputSize;
      let outH = outputSize;
      if (ratio >= 1) outH = Math.round(outputSize / ratio);
      else outW = Math.round(outputSize * ratio);

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      // Fill white for JPEG (no alpha)
      if (outputType === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, outW, outH);
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

      const blob: Blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Encoding failed"))),
          outputType,
          quality,
        );
      });
      const ext = outputType === "image/png" ? "png" : outputType === "image/webp" ? "webp" : "jpg";
      const out = new File([blob], `crop-${Date.now()}.${ext}`, { type: outputType });
      await onConfirm(out);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-card text-foreground shadow-2xl ring-1 ring-border">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-bold tracking-tight">Crop your photo</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4">
          <div
            ref={frameRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onWheel={onWheel}
            className="relative mx-auto w-full select-none touch-none overflow-hidden rounded-xl bg-black"
            style={{ aspectRatio: String(aspect) }}
          >
            {src && img ? (
              <img
                src={src}
                alt="Crop preview"
                draggable={false}
                className="absolute left-1/2 top-1/2 max-w-none origin-center"
                style={{
                  width: img.naturalWidth,
                  height: img.naturalHeight,
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                  transformOrigin: "center center",
                }}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-white/70">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            )}

            {/* Crop ring overlay */}
            {aspect === 1 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-full w-full rounded-full ring-2 ring-white/70 [box-shadow:0_0_0_9999px_rgba(0,0,0,0.45)]" />
              </div>
            )}
            {aspect !== 1 && (
              <div className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-white/70" />
            )}
          </div>

          {/* Zoom slider */}
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleZoom(zoom / 1.15)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border hover:bg-muted"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <input
              type="range"
              min={minZoom}
              max={maxZoom}
              step={(maxZoom - minZoom) / 100 || 0.01}
              value={zoom}
              onChange={(e) => handleZoom(Number(e.target.value))}
              className="flex-1 accent-primary"
              aria-label="Zoom"
            />
            <button
              type="button"
              onClick={() => handleZoom(zoom * 1.15)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border hover:bg-muted"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border hover:bg-muted"
              aria-label="Reset"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Drag to reposition · pinch or scroll to zoom
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border bg-muted/30 px-4 py-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy || !img}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {busy ? "Saving…" : "Apply & upload"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImageCropDialog;
