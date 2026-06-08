import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Send, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { checkRateLimit } from "@/lib/rateLimit";

export const Route = createFileRoute("/_authenticated/messages/$conversationId")({
  head: () => ({ meta: [{ title: "Conversation — Silav Weddings" }] }),
  component: ConversationPage,
});

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
};

function ConversationPage() {
  const { conversationId } = Route.useParams();
  const { user } = useAuth();
  const qc = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");

  const convQ = useQuery({
    enabled: !!user,
    queryKey: ["conversation", conversationId],
    queryFn: async () => {
      const { data } = await supabase
        .from("conversations" as never)
        .select(
          "id, customer_id, vendor_id, vendor:vendors!conversations_vendor_id_fkey(business_name, cover_image_url, user_id)",
        )
        .eq("id", conversationId)
        .maybeSingle();
      return data as any;
    },
  });

  const msgsQ = useQuery({
    enabled: !!user,
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      const { data } = await supabase
        .from("messages" as never)
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });
      return (data ?? []) as unknown as Message[];
    },
    refetchInterval: 5_000,
  });

  // Mark incoming messages as read
  useEffect(() => {
    if (!user || !msgsQ.data?.length) return;
    const unreadIds = msgsQ.data
      .filter((m) => !m.read_at && m.sender_id !== user.id)
      .map((m) => m.id);
    if (!unreadIds.length) return;
    (async () => {
      await (supabase.from("messages" as never) as any)
        .update({ read_at: new Date().toISOString() })
        .in("id", unreadIds);
      qc.invalidateQueries({ queryKey: ["unread-messages"] });
    })();
  }, [msgsQ.data, user, qc]);

  // Auto-scroll on new messages
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgsQ.data?.length]);

  const send = useMutation({
    mutationFn: async (body: string) => {
      if (!(await checkRateLimit("chat_message"))) {
        throw new Error("rate_limited");
      }
      const { error } = await (supabase.from("messages" as never) as any).insert({
        conversation_id: conversationId,
        sender_id: user!.id,
        body,
      });
      if (error) throw error;
      await (supabase.from("conversations" as never) as any)
        .update({ last_message_at: new Date().toISOString() })
        .eq("id", conversationId);
    },
    onSuccess: () => {
      setDraft("");
      qc.invalidateQueries({ queryKey: ["messages", conversationId] });
      qc.invalidateQueries({ queryKey: ["my-conversations"] });
    },
    onError: (e: any) => {
      if (e?.message === "rate_limited") return; // toast already shown
      toast.error(e.message ?? "Failed to send");
    },
  });

  const conv = convQ.data;
  const amVendor = conv && user && conv.vendor?.user_id === user.id;
  const title = amVendor ? "Customer" : conv?.vendor?.business_name ?? "Conversation";

  return (
    <AppShell fullBleed>
      <div className="flex h-[calc(100vh-180px)] flex-col">
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
          <Link
            to="/messages"
            aria-label="Back to messages"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-accent"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="h-9 w-9 overflow-hidden rounded-full bg-primary/10">
            {conv?.vendor?.cover_image_url ? (
              <img
                src={conv.vendor.cover_image_url}
                alt={title}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-sm font-bold text-primary">
                {title.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <p className="truncate text-sm font-semibold">{title}</p>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
          {msgsQ.isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : (msgsQ.data ?? []).length === 0 ? (
            <p className="py-10 text-center text-xs text-muted-foreground">
              No messages yet. Say hello!
            </p>
          ) : (
            msgsQ.data!.map((m) => {
              const mine = m.sender_id === user?.id;
              return (
                <div
                  key={m.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[78%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
                      mine
                        ? "rounded-br-md bg-primary text-primary-foreground"
                        : "rounded-bl-md bg-muted text-foreground"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.body}</p>
                    <p
                      className={`mt-1 text-[10px] ${
                        mine ? "text-primary-foreground/70" : "text-muted-foreground"
                      }`}
                    >
                      {new Date(m.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = draft.trim();
            if (!text || send.isPending) return;
            send.mutate(text);
          }}
          className="sticky bottom-0 flex items-end gap-2 border-t border-border bg-background px-3 py-2"
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message…"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                const text = draft.trim();
                if (text && !send.isPending) send.mutate(text);
              }
            }}
            className="max-h-32 flex-1 resize-none rounded-2xl border border-border bg-card px-3 py-2 text-sm focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim() || send.isPending}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50"
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </AppShell>
  );
}
