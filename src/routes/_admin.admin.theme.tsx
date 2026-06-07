import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Palette, Save, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/common/Card";
import {
  DEFAULT_THEME,
  useSiteSettings,
  type ThemeSettings,
} from "@/context/SiteSettingsContext";

export const Route = createFileRoute("/_admin/admin/theme")({
  component: AdminThemePage,
});

const COLOR_FIELDS: Array<{ key: keyof ThemeSettings; label: string }> = [
  { key: "primary", label: "Primary" },
  { key: "secondary", label: "Secondary" },
  { key: "accent", label: "Accent" },
  { key: "background", label: "Background" },
  { key: "foreground", label: "Text" },
  { key: "card", label: "Card surface" },
  { key: "border", label: "Border" },
  { key: "destructive", label: "Danger" },
];

const FONT_OPTIONS = [
  "Outfit",
  "Inter",
  "Figtree",
  "Poppins",
  "Manrope",
  "Space Grotesk",
  "DM Sans",
  "Plus Jakarta Sans",
  "Sora",
  "Instrument Serif",
  "Playfair Display",
  "Lora",
  "Bebas Neue",
];

const RADIUS_OPTIONS = [
  { label: "Sharp", value: "0.25rem" },
  { label: "Subtle", value: "0.5rem" },
  { label: "Soft", value: "0.75rem" },
  { label: "Round", value: "1rem" },
  { label: "Pill", value: "1.5rem" },
];

function AdminThemePage() {
  const { theme, updateTheme, loading } = useSiteSettings();
  const [form, setForm] = useState<ThemeSettings>(theme);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(theme);
  }, [theme]);

  const handleChange = (patch: Partial<ThemeSettings>) => {
    const next = { ...form, ...patch };
    setForm(next);
    // Live preview — apply locally without persisting
    void updateTheme(patch).catch(() => undefined);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateTheme(form);
      toast.success("Theme saved — applies everywhere");
    } catch {
      toast.error("Couldn't save theme");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setForm(DEFAULT_THEME);
    await updateTheme(DEFAULT_THEME);
    toast.success("Theme reset to default");
  };

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-2">
        <Palette className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold">Theme</h1>
      </header>
      <p className="text-xs text-muted-foreground">
        Change colors, fonts and shape. Updates apply across the entire website live.
      </p>

      {/* Colors */}
      <Card className="space-y-3 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Colors
        </p>
        <div className="grid grid-cols-2 gap-3">
          {COLOR_FIELDS.map((f) => (
            <label key={f.key} className="flex items-center gap-2">
              <input
                type="color"
                value={String(form[f.key])}
                onChange={(e) => handleChange({ [f.key]: e.target.value } as Partial<ThemeSettings>)}
                className="h-9 w-9 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium">{f.label}</p>
                <p className="truncate text-[10px] text-muted-foreground">
                  {String(form[f.key])}
                </p>
              </div>
            </label>
          ))}
        </div>
      </Card>

      {/* Typography */}
      <Card className="space-y-3 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Typography
        </p>
        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium">Heading font</label>
            <select
              value={form.font_heading}
              onChange={(e) => handleChange({ font_heading: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium">Body font</label>
            <select
              value={form.font_body}
              onChange={(e) => handleChange({ font_body: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <p
              className="text-lg font-bold"
              style={{ fontFamily: `"${form.font_heading}"` }}
            >
              The quick brown fox
            </p>
            <p
              className="text-sm text-muted-foreground"
              style={{ fontFamily: `"${form.font_body}"` }}
            >
              jumps over the lazy dog.
            </p>
          </div>
        </div>
      </Card>

      {/* Shape */}
      <Card className="space-y-3 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Corner radius
        </p>
        <div className="grid grid-cols-5 gap-2">
          {RADIUS_OPTIONS.map((r) => {
            const active = form.radius === r.value;
            return (
              <button
                key={r.value}
                type="button"
                onClick={() => handleChange({ radius: r.value })}
                className={`flex flex-col items-center gap-1 border p-2 text-[10px] transition ${
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground"
                }`}
                style={{ borderRadius: r.value }}
              >
                <span
                  className="h-6 w-6 bg-primary"
                  style={{ borderRadius: r.value }}
                />
                {r.label}
              </button>
            );
          })}
        </div>
      </Card>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || loading}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save theme"}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border px-3 text-xs font-medium text-muted-foreground transition hover:bg-accent"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>
    </div>
  );
}
