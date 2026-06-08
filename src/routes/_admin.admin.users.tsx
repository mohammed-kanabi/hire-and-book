import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Users as UsersIcon,
  Search,
  Copy,
  ShieldCheck,
  Store,
  User as UserIcon,
  Calendar,
  ArrowUpDown,
  Check,
  Trash2,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { adminDeleteUser } from "@/lib/api/admin-control.functions";

export const Route = createFileRoute("/_admin/admin/users")({
  component: AdminUsersPage,
});

type ProfileRow = {
  id: string;
  display_name: string | null;
  role: string;
  avatar_url: string | null;
  created_at: string;
};

type RoleKey = "customer" | "vendor" | "admin";
const ROLES: RoleKey[] = ["customer", "vendor", "admin"];
const ROLE_FILTERS: ("all" | RoleKey)[] = ["all", "customer", "vendor", "admin"];

const ROLE_META: Record<
  RoleKey,
  { label: string; Icon: typeof UserIcon; ring: string; chip: string; dot: string }
> = {
  admin: {
    label: "Administrator",
    Icon: ShieldCheck,
    ring: "ring-[#D97757]/30",
    chip: "bg-[#D97757]/10 text-[#D97757] border-[#D97757]/30",
    dot: "bg-[#D97757]",
  },
  vendor: {
    label: "Vendor",
    Icon: Store,
    ring: "ring-[#8C857D]/30",
    chip: "bg-[#3A3335]/5 text-[#3A3335] border-[#E8E2DA]",
    dot: "bg-[#3A3335]",
  },
  customer: {
    label: "Customer",
    Icon: UserIcon,
    ring: "ring-[#E8E2DA]",
    chip: "bg-[#FAF7F2] text-[#8C857D] border-[#E8E2DA]",
    dot: "bg-[#8C857D]",
  },
};

function AdminUsersPage() {
  const qc = useQueryClient();
  const { user: currentUser } = useAuth();
  const deleteUserFn = useServerFn(adminDeleteUser);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | RoleKey>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name">("newest");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["admin", "profiles"],
    queryFn: async () => {
      const { data, error } = await (supabase as unknown as {
        from: (t: string) => {
          select: (s: string) => {
            order: (
              c: string,
              o: { ascending: boolean },
            ) => Promise<{ data: ProfileRow[] | null; error: unknown }>;
          };
        };
      })
        .from("profiles")
        .select("id, display_name, role, avatar_url, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ProfileRow[];
    },
  });

  const setRole = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => {
      const { error } = await (supabase as unknown as {
        from: (t: string) => {
          update: (v: Record<string, unknown>) => {
            eq: (c: string, v: string) => Promise<{ error: unknown }>;
          };
        };
      })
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
    mutationFn: async (id: string) => deleteUserFn({ data: { userId: id } }),
    onMutate: (id) => setDeletingId(id),
    onSettled: () => setDeletingId(null),
    onSuccess: () => {
      toast.success("User deleted");
      qc.invalidateQueries({ queryKey: ["admin", "profiles"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Delete failed"),
  });

  const rows = q.data ?? [];

  const counts = useMemo(() => {
    const c: Record<"total" | RoleKey, number> = {
      total: rows.length,
      customer: 0,
      vendor: 0,
      admin: 0,
    };
    for (const r of rows) {
      if (r.role === "admin" || r.role === "vendor" || r.role === "customer") {
        c[r.role as RoleKey] += 1;
      }
    }
    return c;
  }, [rows]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let out = rows.filter((u) => {
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      if (!matchesRole) return false;
      if (!term) return true;
      return (
        (u.display_name ?? "").toLowerCase().includes(term) ||
        u.id.toLowerCase().includes(term)
      );
    });
    out = [...out].sort((a, b) => {
      if (sortBy === "name") {
        return (a.display_name ?? "").localeCompare(b.display_name ?? "");
      }
      const da = new Date(a.created_at).getTime();
      const db = new Date(b.created_at).getTime();
      return sortBy === "newest" ? db - da : da - db;
    });
    return out;
  }, [rows, search, roleFilter, sortBy]);

  const copyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1200);
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8C857D]">
            User management
          </p>
          <h1
            className="mt-1 text-3xl text-[#3A3335]"
            style={{ fontFamily: "'Newsreader', serif", fontStyle: "italic" }}
          >
            Users
          </h1>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#E8E2DA] bg-white px-3 py-1.5 text-xs text-[#8C857D]">
          <UsersIcon className="h-3.5 w-3.5 text-[#D97757]" strokeWidth={1.5} />
          {counts.total} total
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="All people" value={counts.total} tone="ink" />
        <StatTile label="Customers" value={counts.customer} tone="muted" />
        <StatTile label="Vendors" value={counts.vendor} tone="ink" />
        <StatTile label="Admins" value={counts.admin} tone="clay" />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C857D]"
            strokeWidth={1.5}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or ID…"
            className="h-10 w-full rounded-full border border-[#E8E2DA] bg-white pl-9 pr-3 text-sm text-[#3A3335] placeholder:text-[#8C857D] outline-none focus:border-[#D97757]"
          />
        </div>

        {/* Role filter pills */}
        <div className="flex items-center gap-1 rounded-full border border-[#E8E2DA] bg-white p-1">
          {ROLE_FILTERS.map((r) => {
            const active = roleFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium capitalize transition",
                  active
                    ? "bg-[#F2EDE4] text-[#D97757]"
                    : "text-[#8C857D] hover:text-[#3A3335]",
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
          className="flex h-10 items-center gap-1.5 rounded-full border border-[#E8E2DA] bg-white px-3 text-xs font-medium text-[#3A3335] hover:bg-[#F2EDE4]"
        >
          <ArrowUpDown className="h-3.5 w-3.5 text-[#D97757]" strokeWidth={1.5} />
          {sortBy === "newest"
            ? "Newest"
            : sortBy === "oldest"
              ? "Oldest"
              : "Name"}
        </button>
      </div>

      {/* List */}
      {q.isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E8E2DA] bg-[#FAF7F2] py-16 text-center">
          <UsersIcon
            className="mx-auto h-8 w-8 text-[#8C857D]"
            strokeWidth={1.5}
          />
          <p className="mt-3 text-sm text-[#8C857D]">
            {rows.length === 0 ? "No users yet." : "No users match your filters."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E8E2DA] bg-[#FAF7F2]">
          {filtered.map((u, i) => {
            const role = (u.role as RoleKey) in ROLE_META
              ? (u.role as RoleKey)
              : "customer";
            const meta = ROLE_META[role];
            const RoleIcon = meta.Icon;
            const name = u.display_name?.trim() || "Unnamed";
            const initial = name.slice(0, 1).toUpperCase();
            const joined = new Date(u.created_at);
            const joinedLabel = joined.toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            });

            return (
              <div
                key={u.id}
                className={cn(
                  "group flex items-center gap-4 px-4 py-4 transition hover:bg-white sm:px-5",
                  i !== 0 && "border-t border-[#E8E2DA]",
                )}
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  {u.avatar_url ? (
                    <img
                      src={u.avatar_url}
                      alt={name}
                      className={cn(
                        "h-11 w-11 rounded-full object-cover ring-2",
                        meta.ring,
                      )}
                    />
                  ) : (
                    <div
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-full bg-white text-sm font-semibold text-[#3A3335] ring-2",
                        meta.ring,
                      )}
                      style={{ fontFamily: "'Newsreader', serif" }}
                    >
                      {initial}
                    </div>
                  )}
                  <span
                    className={cn(
                      "absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white ring-2 ring-[#FAF7F2]",
                    )}
                  >
                    <RoleIcon
                      className={cn(
                        "h-2.5 w-2.5",
                        role === "admin"
                          ? "text-[#D97757]"
                          : role === "vendor"
                            ? "text-[#3A3335]"
                            : "text-[#8C857D]",
                      )}
                      strokeWidth={2}
                    />
                  </span>
                </div>

                {/* Identity */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[#3A3335]">
                      {name}
                    </p>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize",
                        meta.chip,
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
                      {meta.label}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#8C857D]">
                    <button
                      type="button"
                      onClick={() => copyId(u.id)}
                      className="inline-flex items-center gap-1 font-mono hover:text-[#D97757]"
                      title="Copy ID"
                    >
                      <span className="truncate max-w-[180px] sm:max-w-[260px]">
                        {u.id}
                      </span>
                      {copiedId === u.id ? (
                        <Check className="h-3 w-3 text-[#D97757]" strokeWidth={2} />
                      ) : (
                        <Copy className="h-3 w-3 opacity-60" strokeWidth={1.5} />
                      )}
                    </button>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" strokeWidth={1.5} />
                      Joined {joinedLabel}
                    </span>
                  </div>
                </div>

                {/* Role select + delete */}
                <div className="flex shrink-0 items-center gap-2">
                  <div className="relative">
                    <select
                      value={u.role}
                      disabled={setRole.isPending}
                      onChange={(e) =>
                        setRole.mutate({ id: u.id, role: e.target.value })
                      }
                      className="h-9 cursor-pointer appearance-none rounded-full border border-[#E8E2DA] bg-white pl-3 pr-8 text-xs font-medium capitalize text-[#3A3335] hover:border-[#D97757]/40 focus:border-[#D97757] focus:outline-none disabled:opacity-50"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <ArrowUpDown
                      className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 rotate-90 text-[#8C857D]"
                      strokeWidth={1.5}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={
                      deletingId === u.id || currentUser?.id === u.id
                    }
                    title={
                      currentUser?.id === u.id
                        ? "You cannot delete your own account here"
                        : "Delete user"
                    }
                    onClick={() => {
                      if (
                        window.confirm(
                          `Permanently delete user "${name}"? This removes their auth record and all related data.`,
                        )
                      ) {
                        deleteUser.mutate(u.id);
                      }
                    }}
                    className="inline-flex h-9 items-center justify-center rounded-full border border-[#E8E2DA] bg-white px-2.5 text-[#3A3335] transition hover:border-[#D97757]/40 hover:text-[#D97757] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "ink" | "muted" | "clay";
}) {
  const valueColor =
    tone === "clay"
      ? "text-[#D97757]"
      : tone === "muted"
        ? "text-[#8C857D]"
        : "text-[#3A3335]";
  return (
    <div className="rounded-2xl border border-[#E8E2DA] bg-[#FAF7F2] p-4 transition hover:border-[#D97757]/40 hover:bg-white">
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#8C857D]">
        {label}
      </p>
      <p
        className={cn("mt-2 text-3xl", valueColor)}
        style={{ fontFamily: "'Newsreader', serif", fontStyle: "italic" }}
      >
        {value}
      </p>
    </div>
  );
}
