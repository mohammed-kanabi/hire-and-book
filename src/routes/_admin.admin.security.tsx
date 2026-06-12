import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, ShieldAlert, ShieldOff, ExternalLink, ShieldHalf } from "lucide-react";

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
  reference?: { type: "migration" | "commit"; value: string; label: string };
  notes?: string;
}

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

type Tone = "emerald" | "amber" | "muted";
const TONES: Record<Tone, string> = {
  emerald: "bg-emerald-500/12 text-emerald-600",
  amber:   "bg-amber-500/15 text-amber-600",
  muted:   "bg-muted text-muted-foreground",
};

const SEVERITY_PILL: Record<Severity, string> = {
  critical: "bg-rose-500/12 text-rose-600 border-rose-500/20",
  high:     "bg-orange-500/12 text-orange-600 border-orange-500/20",
  medium:   "bg-amber-500/12 text-amber-600 border-amber-500/20",
  low:      "bg-sky-500/12 text-sky-600 border-sky-500/20",
  info:     "bg-muted text-muted-foreground border-border",
};

const STATUS_META: Record<
  FindingStatus,
  { label: string; pill: string; icon: typeof ShieldCheck; tone: Tone }
> = {
  fixed:   { label: "Fixed",   icon: ShieldCheck, pill: "bg-emerald-500/12 text-emerald-600 border-emerald-500/20", tone: "emerald" },
  open:    { label: "Open",    icon: ShieldAlert, pill: "bg-amber-500/12 text-amber-600 border-amber-500/20",       tone: "amber"   },
  ignored: { label: "Ignored", icon: ShieldOff,   pill: "bg-muted text-muted-foreground border-border",              tone: "muted"   },
};

function AdminSecurityPage() {
  const counts = FINDINGS.reduce(
    (acc, f) => { acc[f.status]++; return acc; },
    { open: 0, fixed: 0, ignored: 0 } as Record<FindingStatus, number>,
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-lg shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -end-12 -top-14 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 start-1/3 h-36 w-36 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-75">Compliance</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Security Audit</h1>
            <p className="mt-1.5 text-sm opacity-80">
              Findings from Supabase linter, Wiz, and manual review. Fixed findings link to their remediation migration.
            </p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <ShieldHalf className="h-6 w-6" />
          </span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        {(["fixed", "open", "ignored"] as FindingStatus[]).map((status) => {
          const meta = STATUS_META[status];
          const Icon = meta.icon;
          return (
            <div key={status} className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
              <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", TONES[meta.tone])}>
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-3xl font-bold leading-none">{counts[status]}</p>
              <p className="mt-1.5 text-xs font-medium text-muted-foreground capitalize">{meta.label}</p>
            </div>
          );
        })}
      </div>

      {/* Findings table */}
      <div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
        <div className="border-b border-border/50 bg-muted/30 px-5 py-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">All findings</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Finding</th>
                <th className="px-5 py-3 text-left font-medium">Scanner</th>
                <th className="px-5 py-3 text-left font-medium">Severity</th>
                <th className="px-5 py-3 text-left font-medium">Status</th>
                <th className="px-5 py-3 text-left font-medium">Detected</th>
                <th className="px-5 py-3 text-left font-medium">Reference</th>
              </tr>
            </thead>
            <tbody>
              {FINDINGS.map((f, i) => {
                const statusMeta = STATUS_META[f.status];
                const StatusIcon = statusMeta.icon;
                return (
                  <tr
                    key={f.id}
                    className={cn("align-top transition hover:bg-muted/30", i !== 0 && "border-t border-border/50")}
                  >
                    <td className="px-5 py-4">
                      <div className="font-medium">{f.title}</div>
                      <div className="mt-1 max-w-sm text-xs text-muted-foreground">{f.description}</div>
                      {f.notes && (
                        <div className="mt-1 text-xs italic text-muted-foreground">Note: {f.notes}</div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <code className="rounded-lg bg-muted px-1.5 py-0.5 text-xs">{f.scanner}</code>
                    </td>
                    <td className="px-5 py-4">
                      <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", SEVERITY_PILL[f.severity])}>
                        {f.severity}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium", statusMeta.pill)}>
                        <StatusIcon className="h-3 w-3" />
                        {statusMeta.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground">
                      <div>{f.detectedAt}</div>
                      {f.resolvedAt && <div className="text-emerald-600">→ {f.resolvedAt}</div>}
                    </td>
                    <td className="px-5 py-4">
                      {f.reference ? (
                        <div className="space-y-0.5">
                          <div className="text-xs font-medium">{f.reference.label}</div>
                          <code className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <ExternalLink className="h-3 w-3" />
                            {f.reference.value.slice(0, 24)}…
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
      </div>
    </div>
  );
}
