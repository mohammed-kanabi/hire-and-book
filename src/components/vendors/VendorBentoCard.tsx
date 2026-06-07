import { Link } from "@tanstack/react-router";
import { MapPin, ShieldCheck, Sparkles, Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Vendor } from "@/@types/vendor.types";
import { cn } from "@/lib/utils";

export type BentoSize = "hero" | "wide" | "tall" | "regular";

interface Props {
  vendor: Vendor;
  size?: BentoSize;
}

// Mobile-first bento sizing — built for a ~398px container width.
const sizeClasses: Record<BentoSize, string> = {
  hero: "col-span-2 row-span-2 min-h-[360px]",
  wide: "col-span-2 min-h-[180px]",
  tall: "row-span-2 min-h-[360px]",
  regular: "min-h-[220px]",
};

export function VendorBentoCard({ vendor, size = "regular" }: Props) {
  const { t } = useTranslation("vendors");
  const rating = Number(vendor.rating) || 0;
  const isLarge = size === "hero" || size === "wide" || size === "tall";

  return (
    <Link
      to="/vendors/$vendorId"
      params={{ vendorId: vendor.id }}
      className={cn(
        "group relative isolate block overflow-hidden rounded-3xl border border-white/10 bg-card shadow-card transition-all duration-500 hover:-translate-y-0.5 hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        sizeClasses[size],
      )}
    >
      {/* Cover image */}
      {vendor.cover_image_url ? (
        <img
          src={vendor.cover_image_url}
          alt={vendor.business_name}
          loading="lazy"
          className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110"
        />
      ) : (
        <div className="absolute inset-0 -z-10 flex items-center justify-center bg-gradient-brand-soft text-6xl font-semibold text-primary/40">
          {vendor.business_name.charAt(0)}
        </div>
      )}

      {/* Readability gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/5" />

      {/* Top badges only — no arrow circle */}
      <div className="absolute inset-x-3 top-3 flex flex-wrap items-start gap-1.5">
        {vendor.is_featured && (
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-secondary-foreground shadow-sm">
            <Sparkles className="h-2.5 w-2.5" />
            {t("card.featured")}
          </span>
        )}
        {vendor.verification_status === "approved" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-neutral-900 shadow-sm backdrop-blur">
            <ShieldCheck className="h-2.5 w-2.5 text-emerald-600" />
            {t("card.verified")}
          </span>
        )}
      </div>

      {/* Bottom content */}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 text-white",
          isLarge ? "p-5" : "p-3.5",
        )}
      >
        <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-white/75">
          {t(`business_types.${vendor.business_type}`)}
        </p>
        <h3
          className={cn(
            "mt-1 font-semibold leading-[1.1] drop-shadow",
            size === "hero"
              ? "text-3xl"
              : size === "wide" || size === "tall"
              ? "text-xl"
              : "text-base",
          )}
          style={{ fontFamily: "var(--font-display)" }}
        >
          {vendor.business_name}
        </h3>

        {size === "hero" && vendor.description && (
          <p className="mt-2 line-clamp-2 text-xs text-white/85">
            {vendor.description}
          </p>
        )}

        <div
          className={cn(
            "mt-2.5 flex items-center gap-2 text-[11px]",
            isLarge && "text-xs",
          )}
        >
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 backdrop-blur-sm">
            <Star className="h-3 w-3 fill-secondary text-secondary" />
            <span className="font-semibold">{rating.toFixed(1)}</span>
            {isLarge && (
              <span className="text-white/70">({vendor.total_reviews ?? 0})</span>
            )}
          </span>
          {vendor.city && (
            <span className="inline-flex min-w-0 items-center gap-0.5 truncate text-white/80">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{vendor.city}</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
