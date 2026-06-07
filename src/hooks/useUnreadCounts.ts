import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";

/** Unread messages addressed to the current user (sent by someone else, read_at is null) */
export function useUnreadMessagesCount() {
  const { user } = useAuth();
  return useQuery({
    enabled: !!user,
    queryKey: ["unread-messages", user?.id],
    queryFn: async () => {
      if (!user) return 0;
      // get my conversation ids (as customer OR as vendor owner)
      const { data: vendorRow } = await supabase
        .from("vendors")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      const vendorId = (vendorRow as any)?.id as string | undefined;

      const orFilter = vendorId
        ? `customer_id.eq.${user.id},vendor_id.eq.${vendorId}`
        : `customer_id.eq.${user.id}`;
      const { data: convs } = await supabase
        .from("conversations" as never)
        .select("id")
        .or(orFilter);

      const convIds = (convs ?? []).map((c: any) => c.id);
      if (convIds.length === 0) return 0;

      const { count } = await supabase
        .from("messages" as never)
        .select("*", { count: "exact", head: true })
        .in("conversation_id", convIds)
        .is("read_at", null)
        .neq("sender_id", user.id);
      return count ?? 0;
    },
    refetchInterval: 30_000,
  });
}

export function useUnreadNotificationsCount() {
  const { user } = useAuth();
  return useQuery({
    enabled: !!user,
    queryKey: ["unread-notifications", user?.id],
    queryFn: async () => {
      if (!user) return 0;
      const { count } = await supabase
        .from("notifications" as never)
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .is("read_at", null);
      return count ?? 0;
    },
    refetchInterval: 30_000,
  });
}
