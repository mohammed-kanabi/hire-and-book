import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { supabase } from "@/lib/supabase";

export type DoctorIssue = {
  id: string;
  label: string;
  status: "warn" | "fail";
  detail?: string;
};

type Summary = {
  issues: DoctorIssue[];
  warn: number;
  fail: number;
  ranAt: number;
};

async function runDoctorSummary(): Promise<Summary> {
  const issues: DoctorIssue[] = [];
  const head = { count: "exact" as const, head: true };

  // Reachability
  const [dbRes, storage] = await Promise.all([
    supabase.from("profiles").select("id", head),
    supabase.storage.listBuckets(),
  ]);
  if (dbRes.error) {
    issues.push({
      id: "db",
      label: "Database unreachable",
      status: "fail",
      detail: dbRes.error.message,
    });
  }
  if (storage.error) {
    issues.push({
      id: "storage",
      label: "Storage unreachable",
      status: "fail",
      detail: storage.error.message,
    });
  }

  // Data integrity
  const [
    vendorsNoUser,
    vendorsNoName,
    vendorsPending,
    servicesOrphan,
    bookingsNoVendor,
    bookingsNoPrice,
    admins,
  ] = await Promise.all([
    supabase.from("vendors").select("id", head).is("user_id", null),
    supabase.from("vendors").select("id", head).is("business_name", null),
    supabase.from("vendors").select("id", head).eq("verification_status", "pending"),
    supabase.from("vendor_services").select("id", head).is("vendor_id", null),
    supabase.from("bookings").select("id", head).is("vendor_id", null),
    supabase.from("bookings").select("id", head).is("total_price", null),
    supabase.from("profiles").select("id", head).eq("role", "admin"),
  ]);

  const cnt = (r: { count: number | null }) => r.count ?? 0;
  const push = (
    id: string,
    label: string,
    n: number,
    status: "warn" | "fail" = "warn",
  ) => {
    if (n > 0) issues.push({ id, label, status, detail: `${n} affected` });
  };

  push("vendors-no-user", "Vendors missing owner", cnt(vendorsNoUser));
  push("vendors-no-name", "Vendors missing business name", cnt(vendorsNoName));
  push("vendors-pending", "Pending vendor verification", cnt(vendorsPending));
  push("services-orphan", "Orphan services (no vendor)", cnt(servicesOrphan));
  push("bookings-no-vendor", "Bookings missing vendor", cnt(bookingsNoVendor));
  push("bookings-no-price", "Bookings missing price", cnt(bookingsNoPrice));
  if (cnt(admins) === 0) {
    issues.push({
      id: "admins",
      label: "No admin accounts configured",
      status: "fail",
    });
  }

  return {
    issues,
    warn: issues.filter((i) => i.status === "warn").length,
    fail: issues.filter((i) => i.status === "fail").length,
    ranAt: Date.now(),
  };
}

// Persist across remounts so we don't re-toast the same finding every render.
const seen = new Set<string>();
let primed = false;

export function useDoctorMonitor() {
  const q = useQuery({
    queryKey: ["admin", "doctor", "monitor"],
    queryFn: runDoctorSummary,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    staleTime: 15_000,
  });

  const prevSig = useRef<string>("");

  useEffect(() => {
    if (!q.data) return;
    const sig = q.data.issues.map((i) => `${i.status}:${i.id}`).join("|");
    if (sig === prevSig.current) return;
    prevSig.current = sig;

    // First successful run primes the seen-set silently so we don't spam
    // a stack of toasts on initial load.
    if (!primed) {
      for (const i of q.data.issues) seen.add(`${i.status}:${i.id}`);
      primed = true;
      return;
    }

    for (const issue of q.data.issues) {
      const key = `${issue.status}:${issue.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const message = issue.label;
      const opts = {
        id: `doctor-${key}`,
        description: issue.detail,
        duration: 8000,
      };
      if (issue.status === "fail") toast.error(message, opts);
      else toast.warning(message, opts);
    }

    // Clean up keys for issues that have resolved.
    const live = new Set(q.data.issues.map((i) => `${i.status}:${i.id}`));
    for (const key of [...seen]) if (!live.has(key)) seen.delete(key);
  }, [q.data]);

  return q;
}
