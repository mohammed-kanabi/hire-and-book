import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

/**
 * Ad-hoc client-side rate limiter backed by the `public.check_rate_limit` RPC.
 *
 * Call this BEFORE any user-initiated write (insert/send/submit). If it
 * returns false, the caller MUST abort — a toast has already been shown.
 *
 * Defaults are conservative; tune per action via the limits map below.
 */
export type RateLimitAction =
  | "support_message"
  | "support_thread"
  | "chat_message"
  | "conversation_create"
  | "booking_create"
  | "review_create"
  | "vendor_register";

type LimitSpec = { max: number; windowSec: number; label?: string };

const LIMITS: Record<RateLimitAction, LimitSpec[]> = {
  // Chat-like: burst + sustained
  support_message: [
    { max: 5, windowSec: 10 },
    { max: 30, windowSec: 60 },
  ],
  chat_message: [
    { max: 5, windowSec: 10 },
    { max: 30, windowSec: 60 },
  ],
  // Thread / conversation creation
  support_thread: [{ max: 3, windowSec: 60 * 60, label: "new conversations" }],
  conversation_create: [{ max: 10, windowSec: 60 * 60, label: "new chats" }],
  // Heavier actions
  booking_create: [{ max: 5, windowSec: 60 * 60, label: "bookings" }],
  review_create: [{ max: 5, windowSec: 24 * 60 * 60, label: "reviews" }],
  vendor_register: [{ max: 2, windowSec: 24 * 60 * 60, label: "vendor signups" }],
};

function humanWindow(sec: number) {
  if (sec < 60) return `${sec}s`;
  if (sec < 3600) return `${Math.round(sec / 60)} min`;
  if (sec < 86400) return `${Math.round(sec / 3600)} hr`;
  return `${Math.round(sec / 86400)} day`;
}

/**
 * Returns true when the user is within the limit (and an attempt was logged).
 * Returns false when the limit has been hit; a toast is shown automatically.
 */
export async function checkRateLimit(action: RateLimitAction): Promise<boolean> {
  const specs = LIMITS[action];
  for (const spec of specs) {
    const { data, error } = await (supabase.rpc as any)("check_rate_limit", {
      _action: action,
      _max_count: spec.max,
      _window_seconds: spec.windowSec,
    });
    if (error) {
      // Fail open so a transient backend hiccup doesn't block users,
      // but log it so we notice if it persists.
      console.warn("rate_limit rpc failed", error);
      return true;
    }
    if (data === false) {
      toast.error(
        `Too many ${spec.label ?? "requests"}. Please wait ${humanWindow(spec.windowSec)} and try again.`,
      );
      return false;
    }
  }
  return true;
}
