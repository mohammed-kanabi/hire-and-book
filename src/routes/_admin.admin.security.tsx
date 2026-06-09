import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, ShieldAlert, ShieldOff, ExternalLink } from "lucide-react";

import { Card } from "@/components/common/Card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_admin/admin/security")({
  head: () => ({ meta: [{ title: "Security Audit — Admin" }] }),
  component: AdminSecurityPage,
});

type FindingStatus = "open" | "fixed" | "ignored";
type Severity = "critical" | "high" | "medium" | "low" | "info";

interface SecurityFinding {
  id: string;
  scanner: string;
  title: string;
  description: string;
  severity: Severity;
  status: FindingStatus;
  detectedAt: string;
  resolvedAt?: string;
  /** Related migration filename or commit hash for traceability */
  reference?: { type: "migration" | "commit"; value: string; label: string };
  notes?: string;
}

/**
 * Curated registry of security findings from prior scans (Supabase linter,
 * connector_security_scan / Wiz). When new findings are triaged, append
 * entries here so the audit trail stays in source control.
 */
const FINDINGS: SecurityFinding[] = [
  {
    id: "sec-001",
    scanner: "supabase_linter",
    title: "Profile role self-escalation",
    description:
      "A non-admin could update their own profiles.role. Trigger now hard-fails with insufficient_privilege instead of silently reverting.",
    severity: "critical",
    status: "fixed",
    detectedAt: "2026-06-09",
    resolvedAt: "2026-06-09",
    reference: {
      type: "migration",
      value: "20260609152502_be04c38c-709c-41dd-b132-ebfd0cb0ccac.sql",
      label: "Harden prevent_role_self_escalation",
    },
  },
  {
    id: "sec-002",
    scanner: "supabase_linter",
    title: "Public read on all storage objects",
    description:
      "Blanket \"Public read images\" policy on storage.objects exposed avatars. Replaced with scoped policies: authenticated read for avatars, public read only for covers/portfolios (intentional vendor marketing).",
    severity: "high",
    status: "fixed",
    detectedAt: "2026-06-09",
    resolvedAt: "2026-06-09",
    reference: {
      type: "migration",
      value: "20260609152502_be04c38c-709c-41dd-b132-ebfd0cb0ccac.sql",
      label: "Scope storage read policies",
    },
  },
  {
    id: "sec-003",
    scanner: "supabase_linter",
    title: "SECURITY DEFINER helpers callable by anon",
    description:
      "is_admin, is_conversation_participant, check_rate_limit, handle_new_user, prevent_role_self_escalation, set_updated_at, bump_support_thread. Must remain callable for RLS evaluation; internally scoped by auth.uid().",
    severity: "info",
    status: "ignored",
    detectedAt: "2026-06-09",
    notes: "Required for RLS policy evaluation and rate limiting.",
  },
  {
    id: "sec-004",
    scanner: "connector_security_scan",
    title: "Wiz workspace scan",
    description:
      "Workspace-level Wiz scan runs automatically; no project-specific findings outstanding.",
    severity: "info",
    status: "open",
    detectedAt: "2026-06-09",
    notes: "Review in workspace Security tab for the latest results.",
  },
];

const SEVERITY_STYLES: Record<Severity, string> = {
  critical: "bg-rose-100 text-rose-800 border-rose-200",
  high: "bg-orange-100 text-orange-800 border-orange-200",
  medium: "bg-amber-100 text-amber-800 border-amber-200",
  low: "bg-sky-100 text-sky-800 border-sky-200",
  info: "bg-muted text-muted-foreground border-border",
};

const STATUS_META: Record<
  FindingStatus,
  { label: string; icon: typeof ShieldCheck; className: string }
> = {
  fixed: {
    label: "Fixed",
    icon: ShieldCheck,
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  open: {
    label: "Open",
    icon: ShieldAlert,
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  ignored: {
    label: "Ignored",
    icon: ShieldOff,
    className: "bg-muted text-muted-foreground border-border",
  },
};

function AdminSecurityPage() {
  const counts = FINDINGS.reduce(
    (acc, f) => {
      acc[f.status]++;
      return acc;
    },
    { open: 0, fixed: 0, ignored: 0 } as Record<FindingStatus, number>,
  );

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Security Audit</h1>
        <p className="text-sm text-muted-foreground">
          Findings from Supabase linter, connector_security_scan (Wiz), and manual review.
          Each fixed finding links to its remediation migration for traceability.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-3">
        {(["open", "fixed", "ignored"] as FindingStatus[]).map((status) => {
          const meta = STATUS_META[status];
          const Icon = meta.icon;
          return (
            <Card key={status} className="p-4">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex h-9 w-9 items-center justify-center rounded-lg border",
                    meta.className,
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-2xl font-semibold">{counts[status]}</div>
                  <div className="text-xs text-muted-foreground">{meta.label}</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Finding</th>
                <th className="px-4 py-3 text-left font-medium">Scanner</th>
                <th className="px-4 py-3 text-left font-medium">Severity</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Detected</th>
                <th className="px-4 py-3 text-left font-medium">Reference</th>
              </tr>
            </thead>
            <tbody>
              {FINDINGS.map((f) => {
                const status = STATUS_META[f.status];
                return (
                  <tr key={f.id} className="border-t border-border align-top">
                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">{f.title}</div>
                      <div className="mt-1 max-w-xl text-xs text-muted-foreground">
                        {f.description}
                      </div>
                      {f.notes ? (
                        <div className="mt-1 text-xs italic text-muted-foreground">
                          Note: {f.notes}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                        {f.scanner}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-md border px-2 py-0.5 text-xs font-medium capitalize",
                          SEVERITY_STYLES[f.severity],
                        )}
                      >
                        {f.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium",
                          status.className,
                        )}
                      >
                        <status.icon className="h-3 w-3" />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      <div>{f.detectedAt}</div>
                      {f.resolvedAt ? (
                        <div className="text-emerald-700">→ {f.resolvedAt}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      {f.reference ? (
                        <div className="space-y-0.5">
                          <div className="text-xs font-medium">{f.reference.label}</div>
                          <code className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <ExternalLink className="h-3 w-3" />
                            {f.reference.type}: {f.reference.value}
                          </code>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
