import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  MapPin,
  Globe,
  ShieldCheck,
  Image as ImageIcon,
  Layers,
  Star,
  PlusCircle,
  Clock,
  XCircle,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { useAuth } from "@/hooks/useAuth";
import { vendorsApi } from "@/services/api/vendors.api";

export const Route = createFileRoute("/_authenticated/vendor/manage")({
  head: () => ({ meta: [{ title: "Manage vendor — Silav Weddings" }] }),
  component: VendorManagePage,
});

function VendorManagePage() {
  const { user } = useAuth();
  const userId = user?.id;

  const vendorQ = useQuery({
    enabled: !!userId,
    queryKey: ["vendor", "byUser", userId],
    queryFn: () => vendorsApi.getByUser(userId!),
  });
  const vendor = vendorQ.data;

  const servicesQ = useQuery({
    enabled: !!vendor?.id,
    queryKey: ["vendor", vendor?.id, "services"],
    queryFn: () => vendorsApi.services(vendor!.id),
  });
  const portfolioQ = useQuery({
    enabled: !!vendor?.id,
    queryKey: ["vendor", vendor?.id, "portfolio"],
    queryFn: () => vendorsApi.portfolio(vendor!.id),
  });

  if (vendorQ.isLoading) {
    return (
      <AppShell withSidebar>
        <div className="flex h-64 items-center justify-center">
          <LoadingSpinner />
        </div>
      </AppShell>
    );
  }

  if (!vendor) {
    return (
      <AppShell withSidebar>
        <EmptyState
          title="Become a vendor"
          description="Submit a verification request to start listing your business. An admin will review and approve your application."
          action={
            <Link
              to="/vendor/register"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              <PlusCircle className="h-4 w-4" /> Request verification
            </Link>
          }
        />
      </AppShell>
    );
  }

  // Gate management behind admin approval
  if (vendor.verification_status !== "approved") {
    const isRejected = vendor.verification_status === "rejected";
    return (
      <AppShell withSidebar>
        <Card className="mx-auto max-w-xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
            {isRejected ? (
              <XCircle className="h-7 w-7 text-destructive" />
            ) : (
              <Clock className="h-7 w-7 text-amber-600" />
            )}
          </div>
          <h1 className="text-xl font-bold">
            {isRejected
              ? "Verification rejected"
              : "Verification in progress"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isRejected
              ? "Your vendor application was not approved. Please contact support for more information."
              : "Your vendor application has been submitted and is awaiting admin approval. You'll be able to manage your listing, services and portfolio as soon as it's approved."}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium">
            <ShieldCheck className="h-3.5 w-3.5" />
            Status: {vendor.verification_status}
          </div>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex h-10 items-center rounded-md border border-border px-4 text-sm font-medium hover:bg-secondary"
            >
              Back to home
            </Link>
          </div>
        </Card>
      </AppShell>
    );
  }


  const services = servicesQ.data ?? [];
  const portfolio = portfolioQ.data ?? [];

  return (
    <AppShell withSidebar>
      <div className="space-y-6">
        {/* Header */}
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Your vendor profile
              </p>
              <h1 className="text-2xl font-bold">{vendor.business_name}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                {vendor.business_type && (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                    {vendor.business_type}
                  </span>
                )}
                {vendor.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {vendor.city}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck
                    className={`h-3.5 w-3.5 ${
                      vendor.verification_status === "approved"
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }`}
                  />
                  {vendor.verification_status}
                </span>
                {vendor.rating != null && (
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {Number(vendor.rating).toFixed(1)}
                  </span>
                )}
              </div>
            </div>
            <Link
              to="/vendors/$vendorId"
              params={{ vendorId: vendor.id }}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-primary px-4 text-sm font-medium text-primary hover:bg-primary/10"
            >
              View public page
            </Link>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Services" value={services.length} icon={<Layers className="h-5 w-5 text-primary" />} />
          <Stat label="Portfolio photos" value={portfolio.length} icon={<ImageIcon className="h-5 w-5 text-primary" />} />
          <Stat label="Total reviews" value={vendor.total_reviews ?? 0} icon={<Star className="h-5 w-5 text-amber-500" />} />
        </div>

        {/* Contact */}
        <Card>
          <h2 className="mb-3 text-lg font-semibold">Contact details</h2>
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <Detail icon={<Globe className="h-4 w-4" />} label="Website" value={vendor.website} />
            <Detail icon={<MapPin className="h-4 w-4" />} label="Address" value={vendor.address} />
            <Detail icon={<MapPin className="h-4 w-4" />} label="City" value={vendor.city} />
            <Detail icon={<MapPin className="h-4 w-4" />} label="Country" value={vendor.country} />
          </div>
        </Card>

        {/* Services */}
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Services</h2>
            <span className="text-xs text-muted-foreground">{services.length} total</span>
          </div>
          {services.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No services yet. Add packages so clients know what you offer.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {services.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium">{s.name}</p>
                    {s.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {s.description}
                      </p>
                    )}
                  </div>
                  {s.price != null && (
                    <span className="text-sm font-semibold">
                      {Number(s.price).toLocaleString()}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Portfolio */}
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Portfolio</h2>
            <span className="text-xs text-muted-foreground">{portfolio.length} photos</span>
          </div>
          {portfolio.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Add photos of your past work to attract more clients.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {portfolio.slice(0, 12).map((p) => (
                <div
                  key={p.id}
                  className="aspect-square overflow-hidden rounded-lg bg-muted"
                >
                  {p.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image_url}
                      alt={p.caption ?? ""}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        {icon}
      </div>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </Card>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="text-sm">{value || "—"}</p>
      </div>
    </div>
  );
}
