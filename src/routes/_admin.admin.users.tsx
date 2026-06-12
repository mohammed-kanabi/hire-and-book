import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Users as UsersIcon,
  Search,
  Copy,
  ShieldCheck,
  Store,
  User as UserIcon,
  Calendar,
  ChevronDown,
  Check,
  Trash2,
  SlidersHorizontal,
  Plus,
  X,
  Eye,
  EyeOff,
  Mail,
  KeyRound,
  type LucideIcon,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { adminDeleteUser, adminCreateUser } from "@/lib/api/admin-control.functions";

export const Route = createFileRoute("/_admin/admin/users")({
  component: AdminUsersPage,
});

/* ─── Types ─────────────────────────────────────────────────── */

type ProfileRow = {
  id: string;
  display_name: string | null;
  email: string | null;
  role: string;
  avatar_url: string | null;
  created_at: string;
};

type RoleKey = "customer" | "vendor" | "admin";
const ROLES: RoleKey[] = ["customer", "vendor", "admin"];
const ROLE_FILTERS: ("all" | RoleKey)[] = ["all", "customer", "vendor", "admin"];

/* ─── Role visual config ─────────────────────────────────────── */

type RoleMeta = {
  label: string;
  Icon: LucideIcon;
  pill: string;
  avatar: string;
  dot: string;
};

const ROLE_META: Record<RoleKey, RoleMeta> = {
  admin: {
    label: "Admin",
    Icon: ShieldCheck,
    pill: "bg-rose-500/12 text-rose-600 border-rose-500/20",
    avatar: "from-rose-400 to-pink-600",
    dot: "bg-rose-500",
  },
  vendor: {
    label: "Vendor",
    Icon: Store,
    pill: "bg-violet-500/12 text-violet-600 border-violet-500/20",
    avatar: "from-violet-400 to-purple-600",
    dot: "bg-violet-500",
  },
  customer: {
    label: "Customer",
    Icon: UserIcon,
    pill: "bg-sky-500/12 text-sky-600 border-sky-500/20",
    avatar: "from-sky-400 to-blue-600",
    dot: "bg-sky-500",
  },
};

/* ─── Stat card tones ────────────────────────────────────────── */

type Tone = "primary" | "violet" | "sky" | "rose";
const TONE_CLASSES: Record<Tone, string> = {
  primary: "bg-primary/12 text-primary",
  violet: "bg-violet-500/12 text-violet-600",
  sky: "bg-sky-500/12 text-sky-600",
  rose: "bg-rose-500/12 text-rose-600",
};

/* ─── Page ───────────────────────────────────────────────────── */

function AdminUsersPage() {
  const qc = useQueryClient();
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | RoleKey>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name">("newest");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [armedDelete, setArmedDelete] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showNewPanel, setShowNewPanel] = useState(false);

  /* ── Queries ── */

  const q = useQuery({
    queryKey: ["admin", "profiles"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("profiles")
        .select("id, display_name, email, avatar_url, role, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ProfileRow[];
    },
  });

  /* ── Mutations ── */

  const setRole = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => {
      const { error } = await (supabase as any)
        .from("profiles")
        .update({ role })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Role updated");
      qc.invalidateQueries({ queryKey: ["admin", "profiles"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const deleteUser = useMutation({
    mutationFn: async (id: string) => adminDeleteUser({ userId: id }),
    onMutate: (id) => setDeletingId(id),
    onSettled: () => { setDeletingId(null); setArmedDelete(null); },
    onSuccess: () => {
      toast.success("User deleted");
      qc.invalidateQueries({ queryKey: ["admin", "profiles"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Delete failed"),
  });

  const createUser = useMutation({
    mutationFn: adminCreateUser,
    onSuccess: () => {
      toast.success("User created");
      setShowNewPanel(false);
      qc.invalidateQueries({ queryKey: ["admin", "profiles"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Create failed"),
  });

  /* ── Arm-then-confirm delete ── */
  const handleDelete = (id: string) => {
    if (armedDelete === id) {
      deleteUser.mutate(id);
    } else {
      setArmedDelete(id);
      setTimeout(() => setArmedDelete((prev) => (prev === id ? null : prev)), 3000);
    }
  };

  /* ── Derived data ── */

  const rows = q.data ?? [];

  const counts = useMemo(() => {
    const c = { total: rows.length, customer: 0, vendor: 0, admin: 0 };
    for (const r of rows) {
      if (r.role === "admin" || r.role === "vendor" || r.role === "customer") {
        c[r.role as RoleKey]++;
      }
    }
    return c;
  }, [rows]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let out = rows.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (!term) return true;
      const name = resolveName(u).toLowerCase();
      return (
        name.includes(term) ||
        (u.email ?? "").toLowerCase().includes(term) ||
        u.id.toLowerCase().includes(term)
      );
    });
    out = [...out].sort((a, b) => {
      if (sortBy === "name") return resolveName(a).localeCompare(resolveName(b));
      const da = new Date(a.created_at).getTime();
      const db = new Date(b.created_at).getTime();
      return sortBy === "newest" ? db - da : da - db;
    });
    return out;
  }, [rows, search, roleFilter, sortBy]);

  /* ── Helpers ── */

  const copyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error("Copy failed");
    }
  };

  /* ─── Render ─────────────────────────────────────────────── */

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* ── Hero banner ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-80">
              Admin · Manage
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              User Management
            </h1>
            <p className="mt-1.5 max-w-md text-sm opacity-85">
              View accounts, change roles, and remove users from the platform.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewPanel(true)}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-2xl bg-white/20 px-4 text-sm font-semibold transition hover:bg-white/30"
          >
            <Plus className="h-4 w-4" /> New user
          </button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <StatCard label="Total users" value={counts.total} tone="primary" icon={UsersIcon} />
        <StatCard label="Customers" value={counts.customer} tone="sky" icon={UserIcon} />
        <StatCard label="Vendors" value={counts.vendor} tone="violet" icon={Store} />
        <StatCard label="Admins" value={counts.admin} tone="rose" icon={ShieldCheck} />
      </div>

      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative min-w-[180px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.75} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or ID…"
            className="h-10 w-full rounded-full border border-border/60 bg-card pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
          />
        </div>

        {/* Role filter */}
        <div className="flex items-center gap-1 rounded-full border border-border/60 bg-card p-1">
          {ROLE_FILTERS.map((r) => {
            const active = roleFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition-all",
                  active
                    ? "bg-gradient-brand text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r}
              </button>
            );
          })}
        </div>

        {/* Sort */}
        <button
          type="button"
          onClick={() =>
            setSortBy((s) =>
              s === "newest" ? "oldest" : s === "oldest" ? "name" : "newest",
            )
          }
          className="flex h-10 items-center gap-2 rounded-full border border-border/60 bg-card px-3.5 text-xs font-semibold text-foreground transition hover:border-primary/40"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
          {sortBy === "newest" ? "Newest first" : sortBy === "oldest" ? "Oldest first" : "Name A–Z"}
        </button>
      </div>

      {/* ── User list ── */}
      {q.isLoading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState hasRows={rows.length > 0} />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
          {filtered.map((u, i) => (
            <UserRow
              key={u.id}
              user={u}
              isFirst={i === 0}
              isSelf={currentUser?.id === u.id}
              isDeleting={deletingId === u.id}
              isArmed={armedDelete === u.id}
              isCopied={copiedId === u.id}
              isRoleChanging={setRole.isPending}
              onCopy={() => copyId(u.id)}
              onRoleChange={(role) => setRole.mutate({ id: u.id, role })}
              onDelete={() => handleDelete(u.id)}
            />
          ))}
        </div>
      )}

      {/* Count footer */}
      {filtered.length > 0 && (
        <p className="px-1 text-center text-xs text-muted-foreground">
          Showing {filtered.length} of {rows.length} users
        </p>
      )}

      {/* New user side panel */}
      {showNewPanel && (
        <NewUserPanel
          onClose={() => setShowNewPanel(false)}
          onSubmit={(input) => createUser.mutate(input)}
          saving={createUser.isPending}
        />
      )}
    </div>
  );
}

/* ─── New user panel ─────────────────────────────────────────── */

type NewUserInput = Parameters<typeof adminCreateUser>[0];

function NewUserPanel({
  onClose,
  onSubmit,
  saving,
}: {
  onClose: () => void;
  onSubmit: (input: NewUserInput) => void;
  saving: boolean;
}) {
  const [email, setEmail]             = useState("");
  const [password, setPassword]       = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [role, setRole]               = useState<RoleKey>("customer");
  const [sendInvite, setSendInvite]   = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { toast.error("Email is required"); return; }
    if (!sendInvite && password.trim().length > 0 && password.trim().length < 8) {
      toast.error("Password must be at least 8 characters"); return;
    }
    onSubmit({
      email: email.trim(),
      password: sendInvite ? undefined : password.trim() || undefined,
      displayName: displayName.trim() || undefined,
      role,
      sendInvite: sendInvite || !password.trim(),
    });
  };

  const inputCls =
    "h-10 w-full rounded-xl border border-border/60 bg-background px-3 text-sm outline-none focus:border-primary transition";

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <aside className="fixed inset-y-0 end-0 z-50 flex w-full max-w-md flex-col bg-background shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/50 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <UsersIcon className="h-4 w-4" />
            </span>
            <h2 className="text-base font-semibold">New user</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-border/60 text-muted-foreground transition hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <form id="new-user-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5">
          <div className="space-y-4">

            {/* Email */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Mail className="h-3.5 w-3.5" /> Email <span className="text-primary">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                required
                className={inputCls}
                autoFocus
              />
            </div>

            {/* Send invite toggle */}
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-border/60 bg-muted/30 px-4 py-3">
              <div>
                <p className="text-sm font-medium">Send invite email</p>
                <p className="text-xs text-muted-foreground">
                  {sendInvite
                    ? "User will receive an email to set their own password."
                    : "You set a password below — no email sent."}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={sendInvite}
                onClick={() => setSendInvite((v) => !v)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                  sendInvite ? "bg-primary" : "bg-muted-foreground/30",
                )}
              >
                <span className={cn(
                  "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform",
                  sendInvite ? "translate-x-5" : "translate-x-0",
                )} />
              </button>
            </label>

            {/* Password (shown only when not sending invite) */}
            {!sendInvite && (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <KeyRound className="h-3.5 w-3.5" /> Password
                  <span className="ml-auto font-normal opacity-70">(min 8 chars)</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Leave blank to send invite instead"
                    className={cn(inputCls, "pr-10")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Display name */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Display name (optional)</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Full name"
                className={inputCls}
              />
            </div>

            {/* Role */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Role</label>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map((r) => {
                  const meta = ROLE_META[r];
                  const RIcon = meta.Icon;
                  const active = role === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-xs font-semibold transition",
                        active
                          ? "border-primary bg-primary/8 text-primary"
                          : "border-border/60 bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground",
                      )}
                    >
                      <RIcon className="h-5 w-5" />
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Info callout */}
            <div className="rounded-2xl bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
              {sendInvite || !password.trim() ? (
                <>An invitation email will be sent to <strong>{email || "the address above"}</strong>. The user must click the link to activate their account.</>
              ) : (
                <>Account will be created and immediately active. Share the credentials securely with the user.</>
              )}
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-border/50 p-5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center rounded-2xl border border-border/60 bg-card px-5 text-sm font-medium transition hover:bg-muted"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="new-user-form"
            disabled={saving || !email.trim()}
            className="inline-flex h-10 items-center gap-2 rounded-2xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? (
              <><LoadingSpinner className="h-4 w-4" /> Creating…</>
            ) : sendInvite || !password.trim() ? (
              <><Mail className="h-4 w-4" /> Send invite</>
            ) : (
              <><Plus className="h-4 w-4" /> Create user</>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

/* ─── User row ───────────────────────────────────────────────── */

function UserRow({
  user: u,
  isFirst,
  isSelf,
  isDeleting,
  isArmed,
  isCopied,
  isRoleChanging,
  onCopy,
  onRoleChange,
  onDelete,
}: {
  user: ProfileRow;
  isFirst: boolean;
  isSelf: boolean;
  isDeleting: boolean;
  isArmed: boolean;
  isCopied: boolean;
  isRoleChanging: boolean;
  onCopy: () => void;
  onRoleChange: (role: RoleKey) => void;
  onDelete: () => void;
}) {
  const role = (u.role as RoleKey) in ROLE_META ? (u.role as RoleKey) : "customer";
  const meta = ROLE_META[role];
  const RoleIcon = meta.Icon;
  const name = resolveName(u);
  const initial = name.slice(0, 1).toUpperCase();

  const joinedLabel = new Date(u.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div
      className={cn(
        "group flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-4",
        !isFirst && "border-t border-border/50",
      )}
    >
      {/* ── Avatar + badge ── */}
      <div className="relative shrink-0 self-start sm:self-auto">
        {u.avatar_url ? (
          <img
            src={u.avatar_url}
            alt={name}
            className="h-12 w-12 rounded-2xl object-cover ring-2 ring-border/60"
          />
        ) : (
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-base font-bold text-white shadow-sm",
              meta.avatar,
            )}
          >
            {initial}
          </div>
        )}
        <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-card bg-card shadow-sm">
          <RoleIcon
            className={cn(
              "h-3 w-3",
              role === "admin" ? "text-rose-500" : role === "vendor" ? "text-violet-500" : "text-sky-500",
            )}
            strokeWidth={2.25}
          />
        </span>
      </div>

      {/* ── Identity ── */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-sm font-semibold text-foreground">{name}</p>
          {isSelf && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
              You
            </span>
          )}
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
              meta.pill,
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
            {meta.label}
          </span>
        </div>

        {/* Email + joined + ID */}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {u.email && (
            <span className="truncate max-w-[220px] font-medium">{u.email}</span>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3 shrink-0" strokeWidth={1.75} />
            Joined {joinedLabel}
          </span>
          <button
            type="button"
            onClick={onCopy}
            className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground/70 transition hover:text-primary"
            title="Copy user ID"
          >
            <span className="truncate max-w-[120px]">{u.id.slice(0, 8)}…</span>
            {isCopied ? (
              <Check className="h-3 w-3 text-emerald-500" strokeWidth={2.5} />
            ) : (
              <Copy className="h-3 w-3" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* ── Actions ── */}
      <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
        {/* Role selector */}
        <div className="relative">
          <select
            value={u.role}
            disabled={isRoleChanging || isSelf}
            onChange={(e) => onRoleChange(e.target.value as RoleKey)}
            className={cn(
              "h-9 cursor-pointer appearance-none rounded-xl border border-border/60 bg-card pl-3 pr-7 text-xs font-semibold capitalize transition",
              "hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_META[r].label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            strokeWidth={2}
          />
        </div>

        {/* Delete — two-tap confirm */}
        <button
          type="button"
          disabled={isDeleting || isSelf}
          title={isSelf ? "Cannot delete your own account" : isArmed ? "Click again to confirm delete" : "Delete user"}
          onClick={onDelete}
          className={cn(
            "flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition",
            isArmed
              ? "border-rose-500/40 bg-rose-50 text-rose-600 dark:bg-rose-500/10"
              : "border-border/60 bg-card text-muted-foreground hover:border-rose-400/50 hover:text-rose-500",
            "disabled:cursor-not-allowed disabled:opacity-40",
          )}
        >
          {isDeleting ? (
            <LoadingSpinner className="h-3.5 w-3.5" />
          ) : (
            <Trash2 className="h-3.5 w-3.5" strokeWidth={isArmed ? 2.25 : 1.75} />
          )}
          {isArmed && <span>Sure?</span>}
        </button>
      </div>
    </div>
  );
}

/* ─── Stat card ──────────────────────────────────────────────── */

function StatCard({
  label,
  value,
  tone,
  icon: Icon,
}: {
  label: string;
  value: number;
  tone: Tone;
  icon: LucideIcon;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <span className={cn("flex h-10 w-10 items-center justify-center rounded-2xl", TONE_CLASSES[tone])}>
        <Icon className="h-5 w-5" strokeWidth={2} />
      </span>
      <p className="mt-4 text-3xl font-bold leading-none tracking-tight">{value}</p>
      <p className="mt-1.5 text-xs font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

/* ─── Empty state ────────────────────────────────────────────── */

function EmptyState({ hasRows }: { hasRows: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border/60 bg-card/50 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <UsersIcon className="h-7 w-7" strokeWidth={1.5} />
      </span>
      <p className="text-base font-semibold text-foreground">
        {hasRows ? "No users match" : "No users yet"}
      </p>
      <p className="max-w-xs text-sm text-muted-foreground">
        {hasRows
          ? "Try adjusting your search or role filter."
          : "Users will appear here once they sign up."}
      </p>
    </div>
  );
}

/* ─── Helpers ────────────────────────────────────────────────── */

function resolveName(u: ProfileRow): string {
  if (u.display_name?.trim()) return u.display_name.trim();
  if (u.email) return u.email.split("@")[0];
  return "Unnamed user";
}
