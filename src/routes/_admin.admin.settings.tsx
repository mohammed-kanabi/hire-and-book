import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Save, Image as ImageIcon, X } from "lucide-react";
import { toast } from "sonner";

import { ImageUploader } from "@/components/common/ImageUploader";
import { useAuth } from "@/hooks/useAuth";
import { useSiteSettings, type WebsiteSettings } from "@/context/SiteSettingsContext";

export const Route = createFileRoute("/_admin/admin/settings")({
  component: AdminSettingsPage,
});

const FIELDS: Array<{
  key: keyof WebsiteSettings;
  label: string;
  placeholder: string;
  type?: "text" | "email" | "url" | "textarea";
}> = [
  { key: "site_name",     label: "Site name",     placeholder: "Your brand" },
  { key: "tagline",       label: "Tagline",        placeholder: "Short description" },
  { key: "contact_email", label: "Contact email",  placeholder: "hello@example.com", type: "email" },
  { key: "support_phone", label: "Support phone",  placeholder: "+1 555 0100" },
  { key: "footer_text",   label: "Footer text",    placeholder: "© Your brand", type: "textarea" },
];

const input =
  "h-10 w-full rounded-xl border border-border/60 bg-background px-3 text-sm outline-none focus:border-primary transition";

function AdminSettingsPage() {
  const { website, updateWebsite, loading } = useSiteSettings();
  const { user } = useAuth();
  const [form, setForm] = useState<WebsiteSettings>(website);
  const [saving, setSaving] = useState(false);

  useEffect(() => { setForm(website); }, [website]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateWebsite(form);
      toast.success("Website settings saved");
    } catch {
      toast.error("Couldn't save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-75">Configuration</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Website Settings</h1>
            <p className="mt-1.5 text-sm opacity-80">These values apply across the whole website instantly.</p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <SettingsIcon className="h-6 w-6" />
          </span>
        </div>
      </div>

      {/* Logo */}
      <div className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary/12 text-primary">
              <ImageIcon className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold">Site logo</p>
          </div>
          {form.logo_url && (
            <button
              type="button"
              onClick={async () => {
                setForm({ ...form, logo_url: "" });
                await updateWebsite({ logo_url: "" });
                toast.success("Logo removed");
              }}
              className="inline-flex items-center gap-1 rounded-full border border-border/60 px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-rose-300 hover:text-rose-600"
            >
              <X className="h-3 w-3" /> Remove
            </button>
          )}
        </div>
        <div className="flex items-start gap-4">
          <div className="h-20 w-36 shrink-0 overflow-hidden rounded-2xl border border-border/60 bg-background p-2">
            {form.logo_url ? (
              <img src={form.logo_url} alt="Current logo" className="h-full w-full object-contain" />
            ) : (
              <div className="flex h-full items-center justify-center text-[10px] text-muted-foreground">
                No logo set
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            {user?.id ? (
              <ImageUploader
                value=""
                onChange={async (url) => {
                  if (!url) return;
                  setForm((f) => ({ ...f, logo_url: url }));
                  await updateWebsite({ logo_url: url });
                  toast.success("Logo updated");
                }}
                bucket="covers"
                folder={user.id}
                aspect="wide"
                cropBeforeUpload={false}
              />
            ) : null}
            <p className="mt-1 text-[11px] text-muted-foreground">
              PNG or SVG on transparent background works best. Changes apply instantly.
            </p>
          </div>
        </div>
      </div>

      {/* Fields */}
      <div className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
        <p className="mb-4 text-sm font-semibold">Site information</p>
        <div className="space-y-4">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">{f.label}</label>
              {f.type === "textarea" ? (
                <textarea
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  rows={2}
                  className="w-full rounded-xl border border-border/60 bg-background px-3 py-2.5 text-sm outline-none focus:border-primary transition"
                />
              ) : (
                <input
                  type={f.type ?? "text"}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className={input}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Save */}
      <button
        type="button"
        onClick={handleSave}
        disabled={saving || loading}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
      >
        <Save className="h-4 w-4" />
        {saving ? "Saving…" : "Save changes"}
      </button>
    </div>
  );
}
