import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LifeBuoy, User as UserIcon, Trash2 } from "lucide-react";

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
  const [armedDelete, setArmedDelete] = useState<string | null>(null);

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
    if (error) { toast.error(error.message); return; }
    toast.success(`Thread ${next}`);
    await qc.invalidateQueries({ queryKey: ["admin-support-threads"] });
  }

  async function deleteThread(id: string) {
    const { error } = await supabase
      .from("support_threads" as never)
      .delete()
      .eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Conversation deleted");
    if (activeId === id) setActiveId(null);
    await qc.invalidateQueries({ queryKey: ["admin-support-threads"] });
  }

  const handleDelete = (id: string) => {
    if (armedDelete === id) {
      void deleteThread(id);
      setArmedDelete(null);
    } else {
      setArmedDelete(id);
      setTimeout(() => setArmedDelete((p) => (p === id ? null : p)), 3000);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-75">Customer care</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Support Inbox</h1>
            <p className="mt-1.5 text-sm opacity-80">
              {threadsQ.data?.threads.length
                ? `${threadsQ.data.threads.length} conversation${threadsQ.data.threads.length === 1 ? "" : "s"} · auto-refreshes every 10s`
                : "All user conversations"}
            </p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <LifeBuoy className="h-6 w-6" />
          </span>
        </div>
      </div>

      {/* Layout */}
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">

        {/* Thread list */}
        <div>
          {threadsQ.isLoading ? (
            <div className="flex justify-center py-10"><LoadingSpinner /></div>
          ) : (threadsQ.data?.threads ?? []).length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border/60 bg-muted/20 py-12 text-center">
              <LifeBuoy className="mx-auto h-7 w-7 text-muted-foreground/40" />
              <p className="mt-2 text-sm text-muted-foreground">No support threads yet.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
              {threadsQ.data!.threads.map((t, i) => {
                const p = threadsQ.data!.profiles[t.user_id];
                const name = p?.display_name || "User";
                const isActive = activeId === t.id;
                const isArmed = armedDelete === t.id;
                return (
                  <div
                    key={t.id}
                    className={cn(
                      "flex items-stretch transition",
                      i !== 0 && "border-t border-border/50",
                      isActive && "bg-primary/8",
                    )}
                  >
                    <button
                      onClick={() => setActiveId(t.id)}
                      className="flex-1 px-3 py-3 text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        {p?.avatar_url ? (
                          <img src={p.avatar_url} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                            <UserIcon className="h-3.5 w-3.5 text-muted-foreground" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-medium">{name}</span>
                            <span className={cn(
                              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                              t.status === "open"
                                ? "bg-emerald-500/12 text-emerald-600"
                                : "bg-muted text-muted-foreground",
                            )}>
                              {t.status}
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                            {t.subject} · {new Date(t.last_message_at).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => handleDelete(t.id)}
                      className={cn(
                        "flex items-center justify-center px-3 text-xs font-medium transition",
                        isArmed
                          ? "text-rose-600"
                          : "text-muted-foreground hover:text-destructive",
                      )}
                      aria-label={isArmed ? "Confirm delete" : "Delete conversation"}
                      title={isArmed ? "Click again to confirm" : "Delete conversation"}
                    >
                      {isArmed ? "Sure?" : <Trash2 className="h-4 w-4" />}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Chat pane */}
        <div className="min-h-[60vh]">
          {active && user ? (
            <div className="flex h-full flex-col gap-3">
              <div className="flex items-center justify-between rounded-2xl border border-border/60 bg-card px-4 py-3 text-sm shadow-sm">
                <span>
                  <span className="font-semibold">
                    {threadsQ.data?.profiles[active.user_id]?.display_name || "User"}
                  </span>
                  <span className="ml-2 text-xs text-muted-foreground">{active.subject}</span>
                </span>
                <button
                  onClick={toggleStatus}
                  className="rounded-xl border border-border/60 px-3 py-1.5 text-xs font-medium transition hover:bg-muted/50"
                >
                  {active.status === "open" ? "Close thread" : "Reopen"}
                </button>
              </div>
              <ChatPane threadId={active.id} userId={user.id} isAdmin />
            </div>
          ) : (
            <div className="flex h-full min-h-[60vh] items-center justify-center rounded-3xl border border-dashed border-border/60 bg-muted/20 text-sm text-muted-foreground">
              Select a thread to reply.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
