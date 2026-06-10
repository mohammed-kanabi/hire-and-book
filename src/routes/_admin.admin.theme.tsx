import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Palette,
  Save,
  RotateCcw,
  Type,
  Square,
  LayoutPanelLeft,
  Briefcase,
  CircleAlert,
  Brush,
  Eye,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/common/Card";
import { HomeTilesEditor } from "@/components/admin/HomeTilesEditor";
import {
  DEFAULT_THEME,
  useSiteSettings,
  type ThemeSettings,
} from "@/context/SiteSettingsContext";

export const Route = createFileRoute("/_admin/admin/theme")({
  component: AdminThemePage,
});

/* ------------------------------ Tokens groups ------------------------------ */

type ColorField = { key: keyof ThemeSettings; label: string; hint?: string };

const BRAND_FIELDS: ColorField[] = [
  { key: "primary", label: "Primary", hint: "Buttons, links, focus" },
  { key: "primary_foreground", label: "On primary", hint: "Text on primary" },
  { key: "secondary", label: "Secondary", hint: "Accents, badges" },
  { key: "secondary_foreground", label: "On secondary" },
  { key: "accent", label: "Accent", hint: "Soft tinted surfaces" },
];

const SURFACE_FIELDS: ColorField[] = [
  { key: "background", label: "Page background" },
  { key: "foreground", label: "Body text" },
  { key: "card", label: "Card surface" },
  { key: "popover", label: "Popover / menu" },
  { key: "muted", label: "Muted surface" },
  { key: "muted_foreground", label: "Muted text" },
  { key: "border", label: "Border" },
  { key: "input", label: "Input border" },
  { key: "ring", label: "Focus ring" },
];

const STATE_FIELDS: ColorField[] = [
  { key: "destructive", label: "Danger / delete" },
  { key: "success", label: "Success" },
  { key: "warning", label: "Warning" },
  { key: "info", label: "Info" },
];

const NAV_FIELDS: ColorField[] = [
  { key: "sidebar", label: "Sidebar / nav bg" },
  { key: "sidebar_foreground", label: "Sidebar text" },
  { key: "hero_bg", label: "Hero background" },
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
  "Noto Kufi Arabic",
];

const RADIUS_OPTIONS = [
  { label: "Sharp", value: "0.25rem" },
  { label: "Subtle", value: "0.5rem" },
  { label: "Soft", value: "0.75rem" },
  { label: "Round", value: "1rem" },
  { label: "Pill", value: "1.5rem" },
];

/* ------------------------------ Presets ------------------------------ */

const PRESETS: Array<{ name: string; theme: Partial<ThemeSettings> }> = [
  {
    name: "Violet (default)",
    theme: {
      primary: "#8B5CF6",
      secondary: "#F59E0B",
      accent: "#E9E2FF",
      hero_bg: "#8B5CF6",
      ring: "#8B5CF6",
    },
  },
  {
    name: "Rose Gold",
    theme: {
      primary: "#E11D48",
      secondary: "#F59E0B",
      accent: "#FDE7EE",
      hero_bg: "#E11D48",
      ring: "#E11D48",
    },
  },
  {
    name: "Emerald",
    theme: {
      primary: "#10B981",
      secondary: "#0EA5E9",
      accent: "#D1FAE5",
      hero_bg: "#10B981",
      ring: "#10B981",
    },
  },
  {
    name: "Midnight",
    theme: {
      primary: "#6366F1",
      secondary: "#22D3EE",
      accent: "#E0E7FF",
      hero_bg: "#1E1B4B",
      ring: "#6366F1",
    },
  },
  {
    name: "Sand",
    theme: {
      primary: "#A16207",
      secondary: "#0F766E",
      accent: "#FEF3C7",
      hero_bg: "#A16207",
      ring: "#A16207",
    },
  },
];

/* ------------------------------ Section ------------------------------ */

function Section({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-start gap-2">
        <span className="mt-0.5 text-primary">{icon}</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{title}</p>
          {subtitle && (
            <p className="text-[11px] text-muted-foreground">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </Card>
  );
}

function ColorGrid({
  fields,
  form,
  onChange,
}: {
  fields: ColorField[];
  form: ThemeSettings;
  onChange: (patch: Partial<ThemeSettings>) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {fields.map((f) => (
        <label
          key={f.key}
          className="flex items-center gap-2 rounded-md border border-border/60 bg-background p-2"
        >
          <input
            type="color"
            value={String(form[f.key] ?? "#000000")}
            onChange={(e) =>
              onChange({ [f.key]: e.target.value } as Partial<ThemeSettings>)
            }
            className="h-9 w-9 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium">{f.label}</p>
            <p className="truncate text-[10px] text-muted-foreground">
              {f.hint ? `${f.hint} · ` : ""}
              {String(form[f.key] ?? "")}
            </p>
          </div>
        </label>
      ))}
    </div>
  );
}

/* ------------------------------ Page ------------------------------ */

function AdminThemePage() {
  const { theme, updateTheme, loading } = useSiteSettings();
  const [form, setForm] = useState<ThemeSettings>({ ...DEFAULT_THEME, ...theme });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({ ...DEFAULT_THEME, ...theme });
  }, [theme]);

  const handleChange = (patch: Partial<ThemeSettings>) => {
    const next = { ...form, ...patch };
    setForm(next);
    // Live preview
    void updateTheme(patch).catch(() => undefined);
  };

  const applyPreset = (p: Partial<ThemeSettings>) => {
    handleChange(p);
    toast.success("Preset applied — preview live");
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

  const previewFont = useMemo(
    () => ({ heading: `"${form.font_heading}"`, body: `"${form.font_body}"` }),
    [form.font_heading, form.font_body],
  );

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold">Theme studio</h1>
        </div>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
          Live preview
        </span>
      </header>
      <p className="text-xs text-muted-foreground">
        Customize every visible surface of the website — brand colors, page
        surfaces, navigation, hero, states, typography and shape. Every change
        previews live across the app.
      </p>

      {/* Presets */}
      <Section
        icon={<Briefcase className="h-4 w-4" />}
        title="Quick presets"
        subtitle="Start from a curated palette, then fine-tune below."
      >
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => applyPreset(p.theme)}
              className="group flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium transition hover:border-primary/40 hover:bg-accent"
            >
              <span className="flex -space-x-1">
                {(["primary", "secondary", "accent"] as const).map((k) => (
                  <span
                    key={k}
                    className="h-3.5 w-3.5 rounded-full ring-2 ring-card"
                    style={{ background: String(p.theme[k] ?? form[k]) }}
                  />
                ))}
              </span>
              {p.name}
            </button>
          ))}
        </div>
      </Section>

      {/* Brand */}
      <Section
        icon={<Brush className="h-4 w-4" />}
        title="Brand colors"
        subtitle="Primary buttons, links, focus rings, and accent tints."
      >
        <ColorGrid fields={BRAND_FIELDS} form={form} onChange={handleChange} />
      </Section>

      {/* Surfaces */}
      <Section
        icon={<LayoutPanelLeft className="h-4 w-4" />}
        title="Surfaces & text"
        subtitle="Page background, cards, popovers, borders, inputs."
      >
        <ColorGrid fields={SURFACE_FIELDS} form={form} onChange={handleChange} />
      </Section>

      {/* States */}
      <Section
        icon={<CircleAlert className="h-4 w-4" />}
        title="States"
        subtitle="Success, warning, info, and danger feedback."
      >
        <ColorGrid fields={STATE_FIELDS} form={form} onChange={handleChange} />
      </Section>

      {/* Navigation & hero */}
      <Section
        icon={<LayoutPanelLeft className="h-4 w-4" />}
        title="Navigation & hero"
        subtitle="Top bar, sidebar, and homepage hero banner."
      >
        <ColorGrid fields={NAV_FIELDS} form={form} onChange={handleChange} />
      </Section>

      {/* Typography */}
      <Section
        icon={<Type className="h-4 w-4" />}
        title="Typography"
        subtitle="Choose the heading and body fonts used across the site."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
        </div>
        <div className="rounded-lg border border-border bg-muted/30 p-3">
          <p className="text-2xl font-bold" style={{ fontFamily: previewFont.heading }}>
            Plan your perfect day
          </p>
          <p
            className="mt-1 text-sm text-muted-foreground"
            style={{ fontFamily: previewFont.body }}
          >
            From venues to florists, find every vendor your wedding needs in one
            place.
          </p>
        </div>
      </Section>

      {/* Shape */}
      <Section
        icon={<Square className="h-4 w-4" />}
        title="Corner radius"
        subtitle="Controls roundness of buttons, cards, and inputs."
      >
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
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
      </Section>

      {/* Homepage category tiles */}
      <Section
        icon={<ImageIcon className="h-4 w-4" />}
        title="Homepage category tiles"
        subtitle="Upload photos and edit the label, subtitle, and badge for each tile shown on the homepage."
      >
        <HomeTilesEditor />
      </Section>

      {/* Live preview */}
      <Section
        icon={<Eye className="h-4 w-4" />}
        title="Live preview"
        subtitle="A snapshot of common components with your current theme."
      >
        <ThemePreview />
      </Section>

      {/* Actions */}
      <div className="sticky bottom-2 z-10 flex gap-2 rounded-xl border border-border bg-card/80 p-2 shadow-lg backdrop-blur">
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

/* ------------------------------ Preview ------------------------------ */

function ThemePreview() {
  return (
    <div className="space-y-3">
      {/* Hero strip */}
      <div className="overflow-hidden rounded-xl" style={{ background: "var(--hero-bg)" }}>
        <div className="p-4 text-primary-foreground">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">
            Hero banner
          </p>
          <p className="mt-1 text-lg font-bold">Your wedding, beautifully planned</p>
          <button className="mt-2 inline-flex h-8 items-center rounded-md bg-card px-3 text-xs font-semibold text-foreground">
            Explore vendors
          </button>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap gap-2">
        <button className="h-9 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground">
          Primary
        </button>
        <button className="h-9 rounded-md bg-secondary px-3 text-xs font-semibold text-secondary-foreground">
          Secondary
        </button>
        <button className="h-9 rounded-md border border-border bg-card px-3 text-xs font-medium">
          Outline
        </button>
        <button className="h-9 rounded-md bg-destructive px-3 text-xs font-semibold text-destructive-foreground">
          Delete
        </button>
      </div>

      {/* Badges / state pills */}
      <div className="flex flex-wrap gap-2">
        <span
          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
          style={{ background: "var(--success)" }}
        >
          Success
        </span>
        <span
          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
          style={{ background: "var(--warning)" }}
        >
          Warning
        </span>
        <span
          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
          style={{ background: "var(--info)" }}
        >
          Info
        </span>
        <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold text-accent-foreground">
          Accent
        </span>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-bold text-muted-foreground">
          Muted
        </span>
      </div>

      {/* Card + input */}
      <div className="rounded-xl border border-border bg-card p-3">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Card surface
        </p>
        <p className="mt-1 text-sm font-semibold">Floral arrangements</p>
        <p className="text-xs text-muted-foreground">
          Bouquets, centerpieces, and aisle decor.
        </p>
        <input
          placeholder="Search vendors…"
          className="mt-2 h-9 w-full rounded-md border border-input bg-background px-3 text-xs outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Sidebar mini */}
      <div
        className="overflow-hidden rounded-xl border border-border"
        style={{ background: "var(--sidebar)", color: "var(--sidebar-foreground)" }}
      >
        <div className="flex">
          <div className="w-28 space-y-1 p-3 text-[11px]">
            <p className="opacity-60">Navigation</p>
            <p className="rounded-md bg-primary/15 px-2 py-1 font-semibold text-primary">
              Dashboard
            </p>
            <p className="px-2 py-1">Vendors</p>
            <p className="px-2 py-1">Bookings</p>
          </div>
          <div className="flex-1 bg-background p-3 text-xs text-foreground">
            <p className="font-semibold">Content area</p>
            <p className="text-muted-foreground">
              The body of every admin and account page uses these tokens.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
