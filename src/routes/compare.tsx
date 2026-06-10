import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, X, MapPin, ShieldCheck, Star, ArrowLeft } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { vendorsApi } from "@/features/vendors";
import { useCompareList } from "@/hooks/useCompareList";
import type { VendorService, VendorPackage } from "@/@types/vendor.types";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare vendors — Silav Weddings" },
      {
        name: "description",
        content: "Compare wedding vendors side-by-side on rating, price, and packages.",
      },
    ],
  }),
  validateSearch: (search): { ids: string } => {
    const ids = typeof search.ids === "string" ? search.ids : "";
    return { ids };
  },
  component: ComparePage,
});

function ComparePage() {
  const { ids } = Route.useSearch();
  const { ids: stored, remove } = useCompareList();
  const idList = (ids ? ids.split(",") : stored).filter(Boolean).slice(0, 3);

  const vendorsQ = useQuery({
    enabled: idList.length > 0,
    queryKey: ["compare", "vendors", idList.join(",")],
    queryFn: async () => {
      const results = await Promise.all(
        idList.map(async (id: string) => {
          const [vendor, services, packages] = await Promise.all([
            vendorsApi.get(id),
            vendorsApi.services(id).catch(() => [] as VendorService[]),
            vendorsApi.activePackages(id).catch(() => [] as VendorPackage[]),
          ]);
          return { id, vendor, services: services as VendorService[], packages: packages as VendorPackage[] };
        }),
      );
      return results;
    },
  });

  if (idList.length === 0) {
    return (
      <AppShell>
        <EmptyState
          title="No vendors selected"
          description="Tap the compare icon on vendor cards to add up to 3 for side-by-side comparison."
          action={
            <Link
              to="/vendors"
              className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              Browse vendors
            </Link>
          }
        />
      </AppShell>
    );
  }

  if (vendorsQ.isLoading) {
    return (
      <AppShell>
        <div className="flex justify-center py-24">
          <LoadingSpinner />
        </div>
      </AppShell>
    );
  }

  const data = vendorsQ.data ?? [];

  // Build feature matrix
  const allFeatures = new Set<string>();
  for (const row of data) {
    for (const pkg of row.packages) {
      const feats = Array.isArray(pkg.features) ? (pkg.features as string[]) : [];
      feats.forEach((f) => allFeatures.add(f));
    }
  }

  return (
    <AppShell>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Link
            to="/vendors"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
          <h1 className="text-base font-semibold">Compare ({data.length})</h1>
          <span className="w-12" />
        </div>

        <div className="overflow-x-auto pb-2">
          <div
            className="grid gap-3"
            style={{ gridTemplateColumns: `repeat(${data.length}, minmax(280px, 1fr))` }}
          >
            {data.map(({ id, vendor, services, packages }: { id: string; vendor: Awaited<ReturnType<typeof vendorsApi.get>>; services: VendorService[]; packages: VendorPackage[] }) => {
              if (!vendor) {
                return (
                  <Card key={id} className="text-xs text-muted-foreground">
                    Vendor not found.
                    <button
                      type="button"
                      className="ms-2 underline"
                      onClick={() => remove(id)}
                    >
                      Remove
                    </button>
                  </Card>
                );
              }
              const minServicePrice =
                services.length > 0
                  ? Math.min(...services.map((s) => Number(s.price) || 0))
                  : null;
              const minPackagePrice =
                packages.length > 0
                  ? Math.min(...packages.map((p) => Number(p.price) || 0))
                  : null;
              return (
                <Card key={id} className="space-y-2 p-0 overflow-hidden">
                  <div className="relative aspect-video bg-muted">
                    {vendor.cover_image_url ? (
                      <img
                        src={vendor.cover_image_url}
                        alt={vendor.business_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-3xl font-bold text-muted-foreground/40">
                        {vendor.business_name.charAt(0)}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => remove(id)}
                      className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-background/90 shadow"
                      aria-label="Remove from compare"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2 p-3">
                    <Link
                      to="/vendors/$vendorId"
                      params={{ vendorId: vendor.id }}
                      className="block truncate text-sm font-semibold hover:underline"
                    >
                      {vendor.business_name}
                    </Link>
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      {vendor.business_type}
                    </p>
                    <Row label="Rating">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {(Number(vendor.rating) || 0).toFixed(1)}
                        <span className="text-muted-foreground">
                          ({vendor.total_reviews ?? 0})
                        </span>
                      </span>
                    </Row>
                    <Row label="Location">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {vendor.city || "—"}
                      </span>
                    </Row>
                    <Row label="Verified">
                      {vendor.verification_status === "approved" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600">
                          <ShieldCheck className="h-3 w-3" /> Yes
                        </span>
                      ) : (
                        "—"
                      )}
                    </Row>
                    <Row label="Services">{services.length}</Row>
                    <Row label="Service from">
                      {minServicePrice != null
                        ? `${minServicePrice.toLocaleString()}`
                        : "—"}
                    </Row>
                    <Row label="Package from">
                      {minPackagePrice != null
                        ? `${packages[0]?.currency ?? ""} ${minPackagePrice.toLocaleString()}`
                        : "—"}
                    </Row>

                    {packages.length > 0 && (
                      <div className="space-y-1.5 border-t border-border pt-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                          Packages
                        </p>
                        {packages.map((p) => (
                          <div key={p.id} className="rounded-md bg-secondary/50 p-2">
                            <p className="flex items-center justify-between text-[11px] font-semibold">
                              <span className="capitalize">{p.tier}</span>
                              <span className="text-primary">
                                {p.currency} {Number(p.price).toLocaleString()}
                              </span>
                            </p>
                            <p className="truncate text-[10px] text-muted-foreground">
                              {p.name}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {allFeatures.size > 0 && (
                      <div className="space-y-1 border-t border-border pt-2">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                          Features
                        </p>
                        <ul className="space-y-0.5">
                          {Array.from(allFeatures).map((f) => {
                            const has = packages.some((p) => {
                              const feats = Array.isArray(p.features)
                                ? (p.features as string[])
                                : [];
                              return feats.includes(f);
                            });
                            return (
                              <li
                                key={f}
                                className="flex items-start gap-1 text-[11px]"
                              >
                                {has ? (
                                  <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                                ) : (
                                  <X className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground/50" />
                                )}
                                <span
                                  className={
                                    has ? "" : "text-muted-foreground/70 line-through"
                                  }
                                >
                                  {f}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    <Link
                      to="/vendors/$vendorId"
                      params={{ vendorId: vendor.id }}
                      className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground"
                    >
                      View profile
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{children}</span>
    </div>
  );
}
