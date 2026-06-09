import { useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { checkRateLimit } from "@/lib/rateLimit";

export const Route = createFileRoute("/_authenticated/messages/")({
  head: () => ({ meta: [{ title: "Messages — Silav Weddings" }] }),
  validateSearch: (s: Record<string, unknown>) => ({
    vendorId: typeof s.vendorId === "string" ? s.vendorId : undefined,
  }),
  component: MessagesPage,
});

type ConvRow = {
  id: string;
  customer_id: string;
  vendor_id: string;
  last_message_at: string;
  vendor?: { business_name: string; cover_image_url: string | null; user_id: string } | null;
  customer?: { display_name: string | null; avatar_url: string | null } | null;
};

function MessagesPage() {
  const { t } = useTranslation("common");
  const { user } = useAuth();
  const { vendorId: openVendorId } = Route.useSearch();
  const navigate = useNavigate();

  // If arriving with ?vendorId=..., find or create a conversation, then go to it
  useEffect(() => {
    if (!user || !openVendorId) return;
    (async () => {
      try {
        const { data: existing } = await supabase
          .from("conversations" as never)
          .select("id")
          .eq("customer_id", user.id)
          .eq("vendor_id", openVendorId)
          .maybeSingle();
        let convId = (existing as any)?.id as string | undefined;
        if (!convId) {
          if (!(await checkRateLimit("conversation_create"))) {
            navigate({ to: "/messages", search: {}, replace: true });
            return;
          }
          const { data: created, error } = await (
            supabase.from("conversations" as never) as any
          )
            .insert({ customer_id: user.id, vendor_id: openVendorId })
            .select("id")
            .single();
          if (error) throw error;
          convId = created.id as string;
        }
        navigate({
          to: "/messages/$conversationId",
          params: { conversationId: convId! },
          replace: true,
        });
      } catch (e: any) {
        toast.error(e.message ?? t("messages_page.toast_open_failed"));
        navigate({ to: "/messages", search: {}, replace: true });
      }
    })();
  }, [user, openVendorId, navigate]);

  const { data, isLoading } = useQuery({
    enabled: !!user,
    queryKey: ["my-conversations", user?.id],
    queryFn: async () => {
      const { data: vRow } = await supabase
        .from("vendors")
        .select("id")
        .eq("user_id", user!.id)
        .maybeSingle();
      const vendorId = (vRow as any)?.id as string | undefined;
      const orFilter = vendorId
        ? `customer_id.eq.${user!.id},vendor_id.eq.${vendorId}`
        : `customer_id.eq.${user!.id}`;

      const { data: convs } = await supabase
        .from("conversations" as never)
        .select(
          "id, customer_id, vendor_id, last_message_at, vendor:vendors!conversations_vendor_id_fkey(business_name, cover_image_url, user_id)",
        )
        .or(orFilter)
        .order("last_message_at", { ascending: false });

      const list = (convs ?? []) as unknown as ConvRow[];

      // fetch customer profiles for vendor-owned conversations
      const customerIds = list
        .filter((c) => vendorId && c.vendor_id === vendorId)
        .map((c) => c.customer_id);
      let profilesMap = new Map<string, { display_name: string | null; avatar_url: string | null }>();
      if (customerIds.length) {
        const { data: profs } = await supabase
          .from("profiles")
          .select("id, display_name, avatar_url")
          .in("id", customerIds);
        profilesMap = new Map((profs ?? []).map((p: any) => [p.id, p]));
      }

      // unread counts per conv
      const convIds = list.map((c) => c.id);
      const unreadMap = new Map<string, number>();
      if (convIds.length) {
        const { data: unreadRows } = await supabase
          .from("messages" as never)
          .select("conversation_id")
          .in("conversation_id", convIds)
          .is("read_at", null)
          .neq("sender_id", user!.id);
        (unreadRows ?? []).forEach((r: any) => {
          unreadMap.set(r.conversation_id, (unreadMap.get(r.conversation_id) ?? 0) + 1);
        });
      }

      // last message preview
      const lastMap = new Map<string, string>();
      if (convIds.length) {
        const { data: lastRows } = await supabase
          .from("messages" as never)
          .select("conversation_id, body, created_at")
          .in("conversation_id", convIds)
          .order("created_at", { ascending: false })
          .limit(200);
        (lastRows ?? []).forEach((r: any) => {
          if (!lastMap.has(r.conversation_id)) lastMap.set(r.conversation_id, r.body);
        });
      }

      return list.map((c) => ({
        ...c,
        customer: profilesMap.get(c.customer_id) ?? null,
        amVendor: vendorId && c.vendor_id === vendorId,
        unread: unreadMap.get(c.id) ?? 0,
        lastBody: lastMap.get(c.id) ?? null,
      }));
    },
    refetchInterval: 30_000,
  });

  return (
    <AppShell>
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">{t("messages_page.title")}</h1>
        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : (data ?? []).length === 0 ? (
          <Card className="text-center">
            <MessageCircle className="mx-auto h-10 w-10 text-primary" />
            <p className="mt-2 text-sm font-medium">{t("messages_page.empty_title")}</p>
            <p className="text-xs text-muted-foreground">
              {t("messages_page.empty_desc")}
            </p>
            <Link
              to="/vendors"
              className="mt-3 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              {t("messages_page.browse_vendors")}
            </Link>
          </Card>
        ) : (
          <ul className="space-y-2">
            {data!.map((c) => {
              const title = c.amVendor
                ? c.customer?.display_name || t("messages_page.fallback_customer")
                : c.vendor?.business_name || t("messages_page.fallback_vendor");
              const avatar = c.amVendor ? c.customer?.avatar_url : c.vendor?.cover_image_url;
              const initial = title.charAt(0).toUpperCase();
              return (
                <li key={c.id}>
                  <Link
                    to="/messages/$conversationId"
                    params={{ conversationId: c.id }}
                    className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-3 shadow-sm transition hover:border-primary/40 hover:shadow-md"
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-primary/10">
                      {avatar ? (
                        <img src={avatar} alt={title} className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-base font-bold text-primary">
                          {initial}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold">{title}</p>
                        <span className="shrink-0 text-[10px] uppercase tracking-wide text-muted-foreground">
                          {new Date(c.last_message_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {c.lastBody ?? t("messages_page.no_messages_preview")}
                      </p>
                    </div>
                    {c.unread > 0 && (
                      <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                        {c.unread}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
