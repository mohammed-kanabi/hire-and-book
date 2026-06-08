import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LifeBuoy, User as UserIcon, Trash2 } from "lucide-react";

import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { ChatPane } from "./_authenticated.support";

export const Route = createFileRoute("/_admin/admin/support")({
  head: () => ({ meta: [{ title: "Support — Admin" }] }),
  component: AdminSupportPage,
});

type Thread = {
  id: string;
  user_id: string;
  subject: string;
  status: "open" | "closed";
  last_message_at: string;
  created_at: string;
};

type ProfileLite = { id: string; display_name: string | null; avatar_url: string | null };

function AdminSupportPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);

  const threadsQ = useQuery({
    queryKey: ["admin-support-threads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("support_threads" as never)
        .select("*")
        .order("last_message_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      const threads = (data ?? []) as unknown as Thread[];
      const userIds = Array.from(new Set(threads.map((t) => t.user_id)));
      let profiles: Record<string, ProfileLite> = {};
      if (userIds.length > 0) {
        const { data: pdata } = await supabase
          .from("profiles" as never)
          .select("id, display_name, avatar_url")
          .in("id", userIds);
        profiles = Object.fromEntries(((pdata ?? []) as unknown as ProfileLite[]).map((p) => [p.id, p]));
      }

      return { threads, profiles };
    },
    refetchInterval: 10000,
  });

  useEffect(() => {
    if (!activeId && threadsQ.data?.threads.length) {
      setActiveId(threadsQ.data.threads[0].id);
    }
  }, [threadsQ.data, activeId]);

  const active = threadsQ.data?.threads.find((t) => t.id === activeId) ?? null;

  async function toggleStatus() {
    if (!active) return;
    const next = active.status === "open" ? "closed" : "open";
    const { error } = await supabase
      .from("support_threads" as never)
      .update({ status: next } as never)
      .eq("id", active.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Thread ${next}`);
    await qc.invalidateQueries({ queryKey: ["admin-support-threads"] });
  }

  async function deleteThread(id: string) {
    if (!confirm("Delete this conversation and all its messages?")) return;
    const { error } = await supabase
      .from("support_threads" as never)
      .delete()
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Conversation deleted");
    if (activeId === id) setActiveId(null);
    await qc.invalidateQueries({ queryKey: ["admin-support-threads"] });
  }

  return (
    <div className="space-y-4 p-4 lg:p-6">
      <div className="flex items-center gap-2">
        <LifeBuoy className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold">Support inbox</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="space-y-2">
          {threadsQ.isLoading ? (
            <div className="flex justify-center py-10"><LoadingSpinner /></div>
          ) : (threadsQ.data?.threads ?? []).length === 0 ? (
            <Card className="text-center text-sm text-muted-foreground">
              No support threads yet.
            </Card>
          ) : (
            <ul className="space-y-2">
              {threadsQ.data!.threads.map((t) => {
                const p = threadsQ.data!.profiles[t.user_id];
                const name = p?.display_name || "User";
                return (
                  <li key={t.id}>
                    <div
                      className={cn(
                        "flex items-stretch rounded-xl border text-sm transition",
                        activeId === t.id
                          ? "border-primary bg-primary/10"
                          : "border-border bg-card hover:bg-accent",
                      )}
                    >
                      <button
                        onClick={() => setActiveId(t.id)}
                        className="flex-1 px-3 py-2.5 text-left"
                      >
                        <div className="flex items-center gap-2">
                          {p?.avatar_url ? (
                            <img src={p.avatar_url} alt="" className="h-7 w-7 rounded-full object-cover" />
                          ) : (
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted">
                              <UserIcon className="h-3.5 w-3.5" />
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate font-medium">{name}</span>
                              <span className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                t.status === "open" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground",
                              )}>
                                {t.status}
                              </span>
                            </div>
                            <div className="truncate text-[11px] text-muted-foreground">
                              {t.subject} · {new Date(t.last_message_at).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={() => deleteThread(t.id)}
                        className="flex items-center justify-center px-3 text-muted-foreground transition hover:text-destructive"
                        aria-label="Delete conversation"
                        title="Delete conversation"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="min-h-[60vh]">
          {active && user ? (
            <div className="flex h-full flex-col gap-2">
              <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2 text-sm">
                <span>
                  <span className="font-semibold">
                    {threadsQ.data?.profiles[active.user_id]?.display_name || "User"}
                  </span>
                  <span className="ml-2 text-xs text-muted-foreground">{active.subject}</span>
                </span>
                <button
                  onClick={toggleStatus}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent"
                >
                  {active.status === "open" ? "Close thread" : "Reopen"}
                </button>
              </div>
              <ChatPane threadId={active.id} userId={user.id} isAdmin />
            </div>
          ) : (
            <Card className="flex h-full min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
              Select a thread to reply.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
