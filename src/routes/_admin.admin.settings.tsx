import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Save, Image as ImageIcon, X } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/common/Card";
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
  { key: "site_name", label: "Site name", placeholder: "Your brand" },
  { key: "tagline", label: "Tagline", placeholder: "Short description" },
  { key: "contact_email", label: "Contact email", placeholder: "hello@example.com", type: "email" },
  { key: "support_phone", label: "Support phone", placeholder: "+1 555 0100" },
  { key: "footer_text", label: "Footer text", placeholder: "© Your brand", type: "textarea" },
];

function AdminSettingsPage() {
  const { website, updateWebsite, loading } = useSiteSettings();
  const { user } = useAuth();
  const [form, setForm] = useState<WebsiteSettings>(website);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(website);
  }, [website]);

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
    <div className="space-y-4">
      <header className="flex items-center gap-2">
        <SettingsIcon className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold">Website settings</h1>
      </header>
      <p className="text-xs text-muted-foreground">
        These values apply across the whole website instantly.
      </p>

      <Card className="space-y-3 p-4">
        {FIELDS.map((f) => (
          <div key={f.key} className="space-y-1">
            <label className="text-xs font-medium text-foreground">{f.label}</label>
            {f.type === "textarea" ? (
              <textarea
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                rows={2}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              />
            ) : (
              <input
                type={f.type ?? "text"}
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:border-primary"
              />
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving || loading}
          className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save changes"}
        </button>
      </Card>
    </div>
  );
}
