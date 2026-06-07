import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, BellRing, Check } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { useUnreadNotificationsCount } from "@/hooks/useUnreadCounts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const unread = useUnreadNotificationsCount();
  const hasUnread = (unread.data ?? 0) > 0;

  const list = useQuery({
    enabled: !!user && open,
    queryKey: ["notifications-recent", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("notifications" as never)
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(10);
      return (data ?? []) as Array<{
        id: string;
        title: string;
        body: string | null;
        link: string | null;
        read_at: string | null;
        created_at: string;
      }>;
    },
  });

  const markAllRead = async () => {
    if (!user) return;
    await (supabase.from("notifications" as never) as any)
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .is("read_at", null);
    qc.invalidateQueries({ queryKey: ["unread-notifications"] });
    qc.invalidateQueries({ queryKey: ["notifications-recent"] });
  };

  if (!user) return null;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {hasUnread ? (
            <BellRing className="h-[1.15rem] w-[1.15rem] text-primary" />
          ) : (
            <Bell className="h-[1.15rem] w-[1.15rem]" />
          )}
          {hasUnread && (
            <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none text-white">
              {(unread.data ?? 0) > 99 ? "99+" : unread.data}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-sm font-semibold">Notifications</span>
          {hasUnread && (
            <button
              onClick={markAllRead}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <Check className="h-3.5 w-3.5" /> Mark all read
            </button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {list.isLoading ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">Loading…</p>
          ) : (list.data ?? []).length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-muted-foreground">
              You're all caught up
            </p>
          ) : (
            list.data!.map((n) => {
              const content = (
                <div
                  className={`border-b border-border/60 px-3 py-2.5 text-sm transition hover:bg-accent ${
                    !n.read_at ? "bg-primary/5" : ""
                  }`}
                >
                  <p className="font-medium text-foreground">{n.title}</p>
                  {n.body && (
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                      {n.body}
                    </p>
                  )}
                  <p className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">
                    {new Date(n.created_at).toLocaleDateString()}
                  </p>
                </div>
              );
              return n.link ? (
                <Link key={n.id} to={n.link} onClick={() => setOpen(false)}>
                  {content}
                </Link>
              ) : (
                <div key={n.id}>{content}</div>
              );
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
