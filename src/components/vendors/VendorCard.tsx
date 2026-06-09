import { Link } from "@tanstack/react-router";
import { MapPin, ShieldCheck, Award, Star, ArrowUpRight, GitCompareArrows } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Vendor } from "@/@types/vendor.types";
import { useCompareList } from "@/hooks/useCompareList";

export function VendorCard({ vendor }: { vendor: Vendor }) {
  const { t } = useTranslation("vendors");
  const rating = Number(vendor.rating) || 0;
  const { toggle, has } = useCompareList();
  const inCompare = has(vendor.id);

  return (
    <Link
      to="/vendors/$vendorId"
      params={{ vendorId: vendor.id }}
      className="group relative block overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {/* Cover */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-muted to-muted/40">
        {vendor.cover_image_url ? (
          <img
            src={vendor.cover_image_url}
            alt={vendor.business_name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-4xl font-bold text-muted-foreground/40">
            {vendor.business_name.charAt(0)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        {/* Top badges */}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {vendor.is_featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-md backdrop-blur">
                <Award className="h-3 w-3" />
                {t("card.featured")}
              </span>
            )}
            {vendor.verification_status === "approved" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-foreground shadow-md backdrop-blur">
                <ShieldCheck className="h-3 w-3 text-emerald-600" />
                {t("card.verified")}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggle(vendor.id);
              }}
              aria-label={inCompare ? "Remove from compare" : "Add to compare"}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-colors ${
                inCompare
                  ? "bg-primary text-primary-foreground"
                  : "bg-white/95 text-foreground hover:bg-primary hover:text-primary-foreground"
              }`}
            >
              <GitCompareArrows className="h-4 w-4" />
            </button>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-foreground opacity-0 shadow-md transition-all duration-300 group-hover:opacity-100 group-hover:rotate-45">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>

        {/* Bottom overlay info */}
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <p className="text-[11px] font-medium uppercase tracking-wider text-white/80">
            {t(`business_types.${vendor.business_type}`)}
          </p>
          <h3 className="mt-0.5 line-clamp-1 text-lg font-semibold drop-shadow">
            {vendor.business_name}
          </h3>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-3 p-4">
        {vendor.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {vendor.description}
          </p>
        )}
        <div className="flex items-center justify-between border-t border-border/60 pt-3 text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span>{rating.toFixed(1)}</span>
            <span className="text-xs font-normal text-muted-foreground">
              ({vendor.total_reviews ?? 0})
            </span>
          </span>
          {vendor.city && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              {vendor.city}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
