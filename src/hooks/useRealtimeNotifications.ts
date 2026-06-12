import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";

/**
 * Live in-app alerts. Subscribes to Supabase Realtime inserts on
 * `notifications` and `messages` so the bell badge and unread counts update
 * instantly (instead of waiting for the 30s poll), with a toast preview.
 *
 * Requires Realtime to be enabled for both tables in the Supabase dashboard
 * (Database → Replication → supabase_realtime publication). RLS still applies:
 * each client only receives rows it is allowed to read.
 */
export function useRealtimeNotifications() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`user-alerts-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const n = payload.new as { title?: string; body?: string | null; link?: string | null };
          qc.invalidateQueries({ queryKey: ["unread-notifications"] });
          qc.invalidateQueries({ queryKey: ["notifications-recent"] });
          toast(n.title ?? "New notification", {
            description: n.body ?? undefined,
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const m = payload.new as { sender_id?: string };
          if (!m.sender_id || m.sender_id === userId) return;
          qc.invalidateQueries({ queryKey: ["unread-messages"] });
          toast("New message", { description: "You received a new message." });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, qc]);
}
