import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MessageCircle, Send, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { checkRateLimit } from "@/lib/rateLimit";

export const Route = createFileRoute("/_authenticated/support")({
  head: () => ({ meta: [{ title: "Chat with us — Support" }] }),
  component: SupportPage,
});

type Thread = {
  id: string;
  user_id: string;
  subject: string;
  status: "open" | "closed";
  last_message_at: string;
  created_at: string;
};

type Msg = {
  id: string;
  thread_id: string;
  sender_id: string;
  body: string;
  is_admin: boolean;
  created_at: string;
};

function SupportPage() {
  const { t } = useTranslation("common");
  const { user } = useAuth();
  const qc = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);

  const threadsQ = useQuery({
    queryKey: ["support-threads", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("support_threads" as never)
        .select("*")
        .eq("user_id", user!.id)
        .order("last_message_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Thread[];
    },
  });

  // Auto-select first thread
  useEffect(() => {
    if (!activeId && threadsQ.data && threadsQ.data.length > 0) {
      setActiveId(threadsQ.data[0].id);
    }
  }, [threadsQ.data, activeId]);

  async function createThread() {
    if (!user) return;
    if (!(await checkRateLimit("support_thread"))) return;
    const { data, error } = await supabase
      .from("support_threads" as never)
      .insert({ user_id: user.id, subject: t("support_page.subject_default") } as never)
      .select()
      .single();
    if (error) {
      toast.error(error.message);
      return;
    }
    await qc.invalidateQueries({ queryKey: ["support-threads", user.id] });
    setActiveId((data as unknown as Thread).id);
  }

  async function deleteThread(id: string) {
    if (!user) return;
    if (!confirm(t("support_page.confirm_delete"))) return;
    const { error } = await supabase
      .from("support_threads" as never)
      .delete()
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(t("support_page.toast_deleted"));
    if (activeId === id) setActiveId(null);
    await qc.invalidateQueries({ queryKey: ["support-threads", user.id] });
  }

  return (
    <AppShell wide>
      <div className="mb-4 flex items-center gap-2">
        <MessageCircle className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold">{t("support_page.title")}</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">

        {/* Thread list */}
        <div className="space-y-3">
          <button
            onClick={createThread}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> {t("support_page.new_conversation")}
          </button>

          {threadsQ.isLoading ? (
            <div className="flex justify-center py-8"><LoadingSpinner /></div>
          ) : (threadsQ.data ?? []).length === 0 ? (
            <Card className="text-center">
              <MessageCircle className="mx-auto h-8 w-8 text-primary" />
              <p className="mt-2 text-sm text-muted-foreground">
                {t("support_page.empty_threads")}
              </p>
            </Card>
          ) : (
            <ul className="space-y-2">
              {(threadsQ.data ?? []).map((th) => (
                <li key={th.id}>
                  <div
                    className={cn(
                      "group flex items-stretch rounded-xl border text-sm transition",
                      activeId === th.id
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card hover:bg-accent",
                    )}
                  >
                    <button
                      onClick={() => setActiveId(th.id)}
                      className="flex-1 px-3 py-2.5 text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium truncate">{th.subject}</span>
                        <span className={cn(
                          "ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          th.status === "open" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground",
                        )}>
                          {t(`status.${th.status === "open" ? "in_progress" : "completed"}`)}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-muted-foreground">
                        {new Date(th.last_message_at).toLocaleString()}
                      </div>
                    </button>
                    <button
                      onClick={() => deleteThread(th.id)}
                      className="flex items-center justify-center px-3 text-muted-foreground transition hover:text-destructive"
                      aria-label={t("support_page.delete_conversation")}
                      title={t("support_page.delete_conversation")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Chat pane */}
        <div className="h-[55vh] min-h-[320px] lg:h-[calc(100vh-12rem)] lg:min-h-[520px]">
          {activeId && user ? (
            <ChatPane threadId={activeId} userId={user.id} isAdmin={false} />
          ) : (
            <Card className="flex h-full min-h-[60vh] flex-col items-center justify-center text-center">
              <ShieldCheck className="h-10 w-10 text-primary" />
              <h3 className="mt-3 text-base font-semibold">{t("support_page.no_active_title")}</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {t("support_page.no_active_desc")}
              </p>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}

/* ================= Shared chat pane (also used by admin) =============== */

export function ChatPane({
  threadId,
  userId,
  isAdmin,
}: {
  threadId: string;
  userId: string;
  isAdmin: boolean;
}) {
  const { t } = useTranslation("common");
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const msgsQ = useQuery({
    queryKey: ["support-messages", threadId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("support_messages" as never)
        .select("*")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as Msg[];
    },
    refetchInterval: 5000,
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgsQ.data?.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || sending) return;
    if (!isAdmin && !(await checkRateLimit("support_message"))) return;
    setSending(true);
    const { error } = await supabase.from("support_messages" as never).insert({
      thread_id: threadId,
      sender_id: userId,
      body: trimmed,
      is_admin: isAdmin,
    } as never);
    setSending(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setBody("");
    await qc.invalidateQueries({ queryKey: ["support-messages", threadId] });
    await qc.invalidateQueries({ queryKey: ["support-threads"] });
  }

  return (
    <Card className="flex h-full min-h-[280px] flex-col p-0 overflow-hidden">
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {msgsQ.isLoading ? (
          <div className="flex justify-center py-8"><LoadingSpinner /></div>
        ) : (msgsQ.data ?? []).length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {t("support_page.empty_messages")}
          </p>
        ) : (
          (msgsQ.data ?? []).map((m) => {
            const mine = m.sender_id === userId;
            return (
              <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm",
                    mine
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-muted text-foreground rounded-bl-sm",
                  )}
                >
                  {!mine && m.is_admin && (
                    <div className="mb-0.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide opacity-80">
                      <ShieldCheck className="h-3 w-3" /> {t("support_page.admin_label")}
                    </div>
                  )}
                  <div className="whitespace-pre-wrap break-words">{m.body}</div>
                  <div className={cn("mt-1 text-[10px]", mine ? "opacity-80" : "text-muted-foreground")}>
                    {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={send} className="flex items-end gap-2 border-t border-border bg-card/60 p-3">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send(e as unknown as React.FormEvent);
            }
          }}
          rows={1}
          maxLength={2000}
          placeholder={t("support_page.message_placeholder")}
          className="min-h-[42px] max-h-32 flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !body.trim()}
          className="flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition disabled:opacity-50"
          aria-label={t("support_page.send_aria")}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </Card>
  );
}
