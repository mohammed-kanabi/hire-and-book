import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Award, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import type {
  BusinessType,
  Vendor,
  VerificationStatus,
} from "@/@types/database.types";
import { useAuth } from "@/hooks/useAuth";
import { ImageUploader } from "@/components/common/ImageUploader";

export const Route = createFileRoute("/_admin/admin/vendors")({
  component: AdminVendorsPage,
});

const BUSINESS_TYPES: BusinessType[] = [
  "venue",
  "photography",
  "catering",
  "decoration",
  "entertainment",
  "other",
];

const VERIFICATION_STATUSES: VerificationStatus[] = ["pending", "approved", "rejected"];

type VendorFormState = {
  business_name: string;
  business_type: BusinessType;
  description: string;
  city: string;
  country: string;
  website: string;
  cover_image_url: string;
  is_featured: boolean;
  verification_status: VerificationStatus;
};

const emptyForm = (): VendorFormState => ({
  business_name: "",
  business_type: "venue",
  description: "",
  city: "",
  country: "",
  website: "",
  cover_image_url: "",
  is_featured: false,
  verification_status: "approved",
});

function AdminVendorsPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Vendor | null>(null);
  const [form, setForm] = useState<VendorFormState>(emptyForm());

  const vendorsQ = useQuery({
    queryKey: ["admin-vendors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vendors")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Vendor[];
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin-vendors"] });
    qc.invalidateQueries({ queryKey: ["vendors"] });
    qc.invalidateQueries({ queryKey: ["vendor-stats"] });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!form.business_name.trim()) throw new Error("Business name is required");
      const patch = {
        business_name: form.business_name.trim(),
        business_type: form.business_type,
        description: form.description.trim() || null,
        city: form.city.trim() || null,
        country: form.country.trim() || null,
        website: form.website.trim() || null,
        cover_image_url: form.cover_image_url.trim() || null,
        is_featured: form.is_featured,
        verification_status: form.verification_status,
      };
      if (editing) {
        const { error } = await supabase.from("vendors").update(patch).eq("id", editing.id);
        if (error) throw error;
      } else {
        if (!user) throw new Error("Not authenticated");
        const { error } = await supabase
          .from("vendors")
          .insert({ ...patch, user_id: user.id });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(editing ? "Vendor updated" : "Vendor added");
      setOpen(false);
      setEditing(null);
      setForm(emptyForm());
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleFeatured = useMutation({
    mutationFn: async (v: Vendor) => {
      const { error } = await supabase
        .from("vendors")
        .update({ is_featured: !v.is_featured })
        .eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("vendors").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Vendor deleted");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setOpen(true);
  };

  const openEdit = (v: Vendor) => {
    setEditing(v);
    setForm({
      business_name: v.business_name,
      business_type: v.business_type,
      description: v.description ?? "",
      city: v.city ?? "",
      country: v.country ?? "",
      website: v.website ?? "",
      cover_image_url: v.cover_image_url ?? "",
      is_featured: v.is_featured,
      verification_status: v.verification_status,
    });
    setOpen(true);
  };

  const filtered = (vendorsQ.data ?? []).filter((v) =>
    search.trim()
      ? v.business_name.toLowerCase().includes(search.trim().toLowerCase())
      : true,
  );

  return (
    <AppShell>
      <div className="space-y-5">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Vendors</h1>
          <p className="text-sm text-muted-foreground">
            Add, edit and feature real vendors. Featured & approved vendors appear on the homepage.
          </p>
        </header>

        <div className="flex gap-2">
          <Input
            placeholder="Search vendors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1"
          />
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
            <DialogTrigger asChild>
              <Button onClick={openCreate} size="icon" aria-label="Add vendor">
                <Plus className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editing ? "Edit vendor" : "Add vendor"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <Field label="Business name">
                  <Input
                    value={form.business_name}
                    onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                    maxLength={120}
                  />
                </Field>
                <Field label="Category">
                  <Select
                    value={form.business_type}
                    onValueChange={(v) =>
                      setForm({ ...form, business_type: v as BusinessType })
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {BUSINESS_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Description">
                  <Textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    maxLength={600}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="City">
                    <Input
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      maxLength={80}
                    />
                  </Field>
                  <Field label="Country">
                    <Input
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      maxLength={80}
                    />
                  </Field>
                </div>
                <Field label="Website">
                  <Input
                    type="url"
                    placeholder="https://..."
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    maxLength={300}
                  />
                </Field>
                <Field label="Cover image">
                  <ImageUploader
                    value={form.cover_image_url}
                    onChange={(url) => setForm({ ...form, cover_image_url: url })}
                    bucket="covers"
                    folder={user?.id ?? "shared"}
                    aspect="wide"
                  />
                </Field>
                <Field label="Status">
                  <Select
                    value={form.verification_status}
                    onValueChange={(v) =>
                      setForm({ ...form, verification_status: v as VerificationStatus })
                    }
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {VERIFICATION_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium">Featured on homepage</p>
                    <p className="text-xs text-muted-foreground">Shown in Editor's Picks</p>
                  </div>
                  <Switch
                    checked={form.is_featured}
                    onCheckedChange={(c) => setForm({ ...form, is_featured: c })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button
                  onClick={() => saveMutation.mutate()}
                  disabled={saveMutation.isPending}
                >
                  {saveMutation.isPending ? "Saving..." : editing ? "Save" : "Add vendor"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {vendorsQ.isLoading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No vendors yet. Click + to add the first one.
          </div>
        ) : (
          <ul className="space-y-2">
            {filtered.map((v) => (
              <li
                key={v.id}
                className="flex gap-3 rounded-xl border border-border bg-card p-3"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {v.cover_image_url ? (
                    <img src={v.cover_image_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-primary/20 to-secondary/20" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold">{v.business_name}</p>
                    {v.is_featured && (
                      <Award className="h-3 w-3 shrink-0 text-primary" />
                    )}
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {v.business_type}{v.city ? ` · ${v.city}` : ""}
                  </p>
                  <div className="mt-1 flex gap-1">
                    <Badge
                      variant={
                        v.verification_status === "approved"
                          ? "default"
                          : v.verification_status === "pending"
                            ? "secondary"
                            : "destructive"
                      }
                      className="text-[10px]"
                    >
                      {v.verification_status}
                    </Badge>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => toggleFeatured.mutate(v)}
                    aria-label="Toggle featured"
                    className="h-7 w-7"
                  >
                    <Award
                      className={`h-3.5 w-3.5 ${v.is_featured ? "fill-primary text-primary" : ""}`}
                    />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => openEdit(v)}
                    aria-label="Edit"
                    className="h-7 w-7"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      if (confirm(`Delete ${v.business_name}?`)) deleteMutation.mutate(v.id);
                    }}
                    aria-label="Delete"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium">{label}</Label>
      {children}
    </div>
  );
}
