import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { supabase } from "@/lib/supabase";

export interface WebsiteSettings {
  site_name: string;
  tagline: string;
  contact_email: string;
  support_phone: string;
  logo_url: string;
  footer_text: string;
}

export interface ThemeSettings {
  // Brand
  primary: string;
  primary_foreground: string;
  secondary: string;
  secondary_foreground: string;
  accent: string;
  // Surfaces
  background: string;
  foreground: string;
  card: string;
  popover: string;
  muted: string;
  muted_foreground: string;
  border: string;
  input: string;
  ring: string;
  // States
  destructive: string;
  success: string;
  warning: string;
  info: string;
  // Navigation / hero
  sidebar: string;
  sidebar_foreground: string;
  hero_bg: string;
  // Shape & type
  radius: string;
  font_heading: string;
  font_body: string;
}

export const DEFAULT_WEBSITE: WebsiteSettings = {
  site_name: "Silav Weddings",
  tagline: "Plan your perfect day",
  contact_email: "",
  support_phone: "",
  logo_url: "",
  footer_text: "© Silav Weddings",
};

export const DEFAULT_THEME: ThemeSettings = {
  primary: "#8B5CF6",
  primary_foreground: "#FFFFFF",
  secondary: "#F59E0B",
  secondary_foreground: "#111827",
  accent: "#E9E2FF",
  background: "#FAFAFA",
  foreground: "#111827",
  card: "#FFFFFF",
  popover: "#FFFFFF",
  muted: "#F3F4F6",
  muted_foreground: "#6B7280",
  border: "#E5E7EB",
  input: "#E5E7EB",
  ring: "#8B5CF6",
  destructive: "#EF4444",
  success: "#10B981",
  warning: "#F59E0B",
  info: "#3B82F6",
  sidebar: "#FFFFFF",
  sidebar_foreground: "#111827",
  hero_bg: "#8B5CF6",
  radius: "1rem",
  font_heading: "Outfit",
  font_body: "Figtree",
};

interface SiteSettingsContextValue {
  website: WebsiteSettings;
  theme: ThemeSettings;
  loading: boolean;
  refresh: () => Promise<void>;
  updateWebsite: (next: Partial<WebsiteSettings>) => Promise<void>;
  updateTheme: (next: Partial<ThemeSettings>) => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | null>(null);

function applyTheme(theme: ThemeSettings) {
  if (typeof document === "undefined") return;
  const r = document.documentElement;
  const set = (k: string, v?: string) => {
    if (v) r.style.setProperty(k, v);
  };
  // Brand
  set("--primary", theme.primary);
  set("--primary-hover", theme.primary);
  set("--primary-foreground", theme.primary_foreground);
  set("--secondary", theme.secondary);
  set("--secondary-hover", theme.secondary);
  set("--secondary-foreground", theme.secondary_foreground);
  set("--accent", theme.accent);
  // States
  set("--destructive", theme.destructive);
  set("--success", theme.success);
  set("--warning", theme.warning);
  set("--info", theme.info);
  // Surfaces (admin override — note dark mode may override via .dark class)
  set("--muted", theme.muted);
  set("--muted-foreground", theme.muted_foreground);
  set("--input", theme.input);
  set("--ring", theme.ring);
  // Sidebar / hero
  set("--sidebar", theme.sidebar);
  set("--sidebar-foreground", theme.sidebar_foreground);
  set("--hero-bg", theme.hero_bg);
  // Shape & type
  set("--radius", theme.radius);
  if (theme.font_heading) {
    r.style.setProperty(
      "--font-display",
      `"${theme.font_heading}", ui-sans-serif, system-ui, sans-serif`,
    );
  }
  if (theme.font_body) {
    r.style.setProperty(
      "--font-sans",
      `"${theme.font_body}", ui-sans-serif, system-ui, sans-serif`,
    );
  }
}

function loadGoogleFonts(heading: string, body: string) {
  if (typeof document === "undefined") return;
  const id = "dynamic-site-fonts";
  const families = Array.from(new Set([heading, body].filter(Boolean)));
  const href = `https://fonts.googleapis.com/css2?${families
    .map((f) => `family=${encodeURIComponent(f)}:wght@400;500;600;700`)
    .join("&")}&display=swap`;
  let link = document.getElementById(id) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  if (link.href !== href) link.href = href;
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [website, setWebsite] = useState<WebsiteSettings>(DEFAULT_WEBSITE);
  const [theme, setTheme] = useState<ThemeSettings>(DEFAULT_THEME);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    const { data } = await (supabase as any)
      .from("site_settings")
      .select("key, value")
      .in("key", ["website", "theme"]);
    if (data) {
      for (const row of data as Array<{ key: string; value: unknown }>) {
        if (row.key === "website") {
          setWebsite({ ...DEFAULT_WEBSITE, ...(row.value as Partial<WebsiteSettings>) });
        }
        if (row.key === "theme") {
          setTheme({ ...DEFAULT_THEME, ...(row.value as Partial<ThemeSettings>) });
        }
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    applyTheme(theme);
    loadGoogleFonts(theme.font_heading, theme.font_body);
  }, [theme]);

  useEffect(() => {
    if (typeof document !== "undefined" && website.site_name) {
      document.title = website.site_name;
    }
  }, [website.site_name]);

  const updateWebsite = async (next: Partial<WebsiteSettings>) => {
    const merged = { ...website, ...next };
    setWebsite(merged);
    await (supabase as any)
      .from("site_settings")
      .upsert({ key: "website", value: merged }, { onConflict: "key" });
  };

  const updateTheme = async (next: Partial<ThemeSettings>) => {
    const merged = { ...theme, ...next };
    setTheme(merged);
    await (supabase as any)
      .from("site_settings")
      .upsert({ key: "theme", value: merged }, { onConflict: "key" });
  };

  const value = useMemo<SiteSettingsContextValue>(
    () => ({ website, theme, loading, refresh, updateWebsite, updateTheme }),
    [website, theme, loading],
  );

  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) throw new Error("useSiteSettings must be used within SiteSettingsProvider");
  return ctx;
}
