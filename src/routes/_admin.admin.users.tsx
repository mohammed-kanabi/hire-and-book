import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Users as UsersIcon } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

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

const ROLES = ["customer", "vendor", "admin"] as const;

function AdminUsersPage() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin", "profiles"],
    queryFn: async () => {
      const { data, error } = await (supabase as unknown as {
        from: (t: string) => {
          select: (s: string) => { order: (c: string, o: { ascending: boolean }) => Promise<{ data: ProfileRow[] | null; error: unknown }> };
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
        from: (t: string) => { update: (v: Record<string, unknown>) => { eq: (c: string, v: string) => Promise<{ error: unknown }> } };
      }).from("profiles").update({ role }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Role updated");
      qc.invalidateQueries({ queryKey: ["admin", "profiles"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-2">
        <UsersIcon className="h-5 w-5 text-primary" />
        <h1 className="text-2xl font-bold">Users</h1>
        <span className="ml-auto text-sm text-muted-foreground">
          {q.data?.length ?? 0} total
        </span>
      </header>

      {q.isLoading ? (
        <div className="flex justify-center py-10"><LoadingSpinner /></div>
      ) : (
        <div className="space-y-2">
          {q.data?.map((u) => (
            <Card key={u.id} className="flex items-center gap-3 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                {(u.display_name ?? "?").slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{u.display_name ?? "Unnamed"}</p>
                <p className="truncate text-xs text-muted-foreground">{u.id}</p>
              </div>
              <select
                value={u.role}
                disabled={setRole.isPending}
                onChange={(e) => setRole.mutate({ id: u.id, role: e.target.value })}
                className="rounded-md border border-border bg-background px-2 py-1 text-xs"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </Card>
          ))}
          {q.data?.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">No users yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
