import { useState, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2, Wallet, Check } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { Input, Select, TextArea } from "@/components/forms";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import type { WeddingBudget, WeddingBudgetItem } from "@/@types/vendor.types";

export const Route = createFileRoute("/_authenticated/budget")({
  head: () => ({
    meta: [
      { title: "Wedding budget — Silav Weddings" },
      {
        name: "description",
        content: "Track your wedding budget by category and see how much you've spent.",
      },
    ],
  }),
  component: BudgetPage,
});

const DEFAULT_CATEGORIES = [
  "Venue",
  "Photography",
  "Videography",
  "Catering",
  "Florist",
  "Music / DJ",
  "Attire",
  "Beauty",
  "Decor",
  "Stationery",
  "Transport",
  "Other",
];

function BudgetPage() {
  const { t } = useTranslation("common");
  const { user } = useAuth();
  const userId = user?.id;
  const qc = useQueryClient();

  const budgetQ = useQuery({
    enabled: !!userId,
    queryKey: ["budget", userId],
    queryFn: async (): Promise<WeddingBudget | null> => {
      const { data, error } = await supabase
        .from("wedding_budgets")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const ensure = useMutation({
    mutationFn: async (): Promise<WeddingBudget> => {
      const { data, error } = await supabase
        .from("wedding_budgets")
        .insert({ user_id: userId!, total_budget: 0, currency: "USD" })
        .select()
        .single();
      if (error) throw error;
      return data as WeddingBudget;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budget", userId] }),
  });

  if (budgetQ.isLoading || !userId) {
    return (
      <AppShell>
        <div className="flex justify-center py-24">
          <LoadingSpinner />
        </div>
      </AppShell>
    );
  }

  const budget = budgetQ.data;
  if (!budget) {
    return (
      <AppShell>
        <EmptyState
          title={t("budget_page.empty_title")}
          description={t("budget_page.empty_desc")}
          action={
            <Button onClick={() => ensure.mutate()} isLoading={ensure.isPending}>
              <Wallet className="me-1.5 h-4 w-4" /> {t("budget_page.create_budget")}
            </Button>
          }
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <BudgetView budget={budget} userId={userId} />
    </AppShell>
  );
}

function BudgetView({ budget, userId }: { budget: WeddingBudget; userId: string }) {
  const { t } = useTranslation("common");
  const qc = useQueryClient();

  const catLabel = (c: string) => t(`budget_page.categories.${c}` as never, { defaultValue: c });

  const itemsQ = useQuery({
    queryKey: ["budget", budget.id, "items"],
    queryFn: async (): Promise<WeddingBudgetItem[]> => {
      const { data, error } = await supabase
        .from("wedding_budget_items")
        .select("*")
        .eq("budget_id", budget.id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as WeddingBudgetItem[];
    },
  });

  const items = itemsQ.data ?? [];

  const updateBudget = useMutation({
    mutationFn: async (patch: Partial<WeddingBudget>) => {
      const { error } = await supabase
        .from("wedding_budgets")
        .update(patch)
        .eq("id", budget.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budget", userId] }),
    onError: (e) => toast.error(e instanceof Error ? e.message : t("budget_page.toast_update_failed")),
  });

  const [draft, setDraft] = useState({
    category: "Venue",
    label: "",
    estimated_cost: "",
    paid_amount: "",
    notes: "",
  });

  const addItem = useMutation({
    mutationFn: async () => {
      if (draft.label.trim().length < 2) throw new Error(t("budget_page.toast_label_required"));
      const est = Number(draft.estimated_cost) || 0;
      const paid = Number(draft.paid_amount) || 0;
      const { error } = await supabase.from("wedding_budget_items").insert({
        budget_id: budget.id,
        user_id: userId,
        category: draft.category,
        label: draft.label.trim(),
        estimated_cost: est,
        paid_amount: paid,
        is_paid: paid >= est && est > 0,
        notes: draft.notes.trim() || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setDraft({ category: draft.category, label: "", estimated_cost: "", paid_amount: "", notes: "" });
      qc.invalidateQueries({ queryKey: ["budget", budget.id, "items"] });
      toast.success(t("budget_page.toast_item_added"));
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("budget_page.toast_add_failed")),
  });

  const updateItem = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<WeddingBudgetItem> }) => {
      const { error } = await supabase
        .from("wedding_budget_items")
        .update(patch)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budget", budget.id, "items"] }),
  });

  const removeItem = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("wedding_budget_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budget", budget.id, "items"] }),
  });

  const totals = useMemo(() => {
    const est = items.reduce((s, i) => s + Number(i.estimated_cost || 0), 0);
    const paid = items.reduce((s, i) => s + Number(i.paid_amount || 0), 0);
    const target = Number(budget.total_budget || 0);
    const remaining = target - paid;
    const byCat = new Map<string, { est: number; paid: number }>();
    for (const i of items) {
      const cur = byCat.get(i.category) ?? { est: 0, paid: 0 };
      cur.est += Number(i.estimated_cost || 0);
      cur.paid += Number(i.paid_amount || 0);
      byCat.set(i.category, cur);
    }
    return { est, paid, target, remaining, byCat };
  }, [items, budget.total_budget]);

  const percent = totals.target > 0 ? Math.min(100, (totals.paid / totals.target) * 100) : 0;
  const currency = budget.currency || "USD";

  return (
    <div className="space-y-4">
      {/* Header / total */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Wallet className="h-4 w-4 text-primary" />
          <h1 className="text-base font-semibold">{t("budget_page.title")}</h1>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Input
            label={t("budget_page.total_budget")}
            type="number"
            defaultValue={String(budget.total_budget)}
            onBlur={(e) =>
              updateBudget.mutate({ total_budget: Number(e.target.value) || 0 })
            }
          />
          <Input
            label={t("budget_page.currency")}
            defaultValue={budget.currency}
            onBlur={(e) =>
              updateBudget.mutate({ currency: e.target.value.trim() || "USD" })
            }
            maxLength={6}
          />
        </div>
        <Input
          label={t("budget_page.wedding_date")}
          type="date"
          defaultValue={budget.wedding_date ?? ""}
          onBlur={(e) => updateBudget.mutate({ wedding_date: e.target.value || null })}
        />

        <div className="rounded-xl border border-border bg-secondary/40 p-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("budget_page.paid")}</span>
            <span className="font-semibold">
              {currency} {totals.paid.toLocaleString()} / {totals.target.toLocaleString()}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-background">
            <div
              className={`h-full rounded-full ${
                percent > 100 ? "bg-destructive" : "bg-primary"
              }`}
              style={{ width: `${Math.min(100, percent)}%` }}
            />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <p className="font-semibold">{currency} {totals.est.toLocaleString()}</p>
              <p className="text-muted-foreground">{t("budget_page.estimated")}</p>
            </div>
            <div>
              <p className="font-semibold">{currency} {totals.paid.toLocaleString()}</p>
              <p className="text-muted-foreground">{t("budget_page.paid")}</p>
            </div>
            <div>
              <p className={`font-semibold ${totals.remaining < 0 ? "text-destructive" : ""}`}>
                {currency} {totals.remaining.toLocaleString()}
              </p>
              <p className="text-muted-foreground">{t("budget_page.remaining")}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Add new */}
      <Card className="space-y-3">
        <h2 className="text-sm font-semibold">{t("budget_page.add_line_item")}</h2>
        <Select
          label={t("budget_page.category")}
          value={draft.category}
          onChange={(e) => setDraft({ ...draft, category: e.target.value })}
          options={DEFAULT_CATEGORIES.map((c) => ({ value: c, label: catLabel(c) }))}
        />
        <Input
          label={t("budget_page.label")}
          placeholder={t("budget_page.label_placeholder")}
          value={draft.label}
          onChange={(e) => setDraft({ ...draft, label: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            label={t("budget_page.estimated")}
            type="number"
            value={draft.estimated_cost}
            onChange={(e) => setDraft({ ...draft, estimated_cost: e.target.value })}
          />
          <Input
            label={t("budget_page.paid")}
            type="number"
            value={draft.paid_amount}
            onChange={(e) => setDraft({ ...draft, paid_amount: e.target.value })}
          />
        </div>
        <TextArea
          label={t("budget_page.notes")}
          rows={2}
          value={draft.notes}
          onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
        />
        <div className="flex justify-end">
          <Button onClick={() => addItem.mutate()} isLoading={addItem.isPending} size="sm">
            <Plus className="me-1 h-4 w-4" /> {t("budget_page.add_item")}
          </Button>
        </div>
      </Card>

      {/* By category */}
      {totals.byCat.size > 0 && (
        <Card className="space-y-2">
          <h2 className="text-sm font-semibold">{t("budget_page.by_category")}</h2>
          <ul className="space-y-2">
            {Array.from(totals.byCat.entries())
              .sort((a, b) => b[1].est - a[1].est)
              .map(([cat, v]) => {
                const pct = v.est > 0 ? Math.min(100, (v.paid / v.est) * 100) : 0;
                return (
                  <li key={cat} className="text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{catLabel(cat)}</span>
                      <span className="text-muted-foreground">
                        {currency} {v.paid.toLocaleString()} / {v.est.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
          </ul>
        </Card>
      )}

      {/* Items list */}
      <Card className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">{t("budget_page.all_items")}</h2>
          <span className="text-xs text-muted-foreground">{items.length}</span>
        </div>
        {itemsQ.isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : items.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            {t("budget_page.items_empty")}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((i) => {
              const est = Number(i.estimated_cost || 0);
              const paid = Number(i.paid_amount || 0);
              const done = i.is_paid || (est > 0 && paid >= est);
              return (
                <li key={i.id} className="flex items-start gap-2 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      updateItem.mutate({
                        id: i.id,
                        patch: { is_paid: !done, paid_amount: !done ? est : paid },
                      })
                    }
                    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      done
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-border bg-background"
                    }`}
                    aria-label={done ? t("budget_page.mark_unpaid") : t("budget_page.mark_paid")}
                  >
                    {done && <Check className="h-3 w-3" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`truncate text-sm font-medium ${done ? "line-through" : ""}`}>
                        {i.label}
                      </p>
                      <p className="shrink-0 text-sm font-semibold">
                        {currency} {paid.toLocaleString()}
                        <span className="text-xs font-normal text-muted-foreground">
                          {" "}/ {est.toLocaleString()}
                        </span>
                      </p>
                    </div>
                    <p className="text-[11px] text-muted-foreground">{catLabel(i.category)}</p>
                    {i.notes && (
                      <p className="mt-0.5 text-xs text-muted-foreground">{i.notes}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem.mutate(i.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-destructive hover:bg-destructive/10"
                    aria-label={t("budget_page.delete_item")}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
